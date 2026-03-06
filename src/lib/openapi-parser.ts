import * as yaml from 'js-yaml';
import type { OpenAPISpec, ParsedEndpoint, PathItem, Operation } from '../types/openapi';

export class OpenAPIParser {
  private spec: OpenAPISpec | null = null;

  async parseFromText(text: string): Promise<ParsedEndpoint[]> {
    try {
      // Try parsing as JSON first, then YAML
      let parsedSpec: OpenAPISpec;
      try {
        parsedSpec = JSON.parse(text);
      } catch {
        parsedSpec = yaml.load(text) as OpenAPISpec;
      }

      if (!parsedSpec.openapi && !(parsedSpec as any).swagger) {
        throw new Error('Invalid OpenAPI specification: missing openapi or swagger field');
      }

      this.spec = parsedSpec;
      return this.extractEndpoints();
    } catch (error) {
      throw new Error(`Failed to parse OpenAPI spec: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async parseFromUrl(url: string): Promise<ParsedEndpoint[]> {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch spec: ${response.status} ${response.statusText}`);
      }
      const text = await response.text();
      return this.parseFromText(text);
    } catch (error) {
      throw new Error(`Failed to load OpenAPI spec from URL: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  getSpec(): OpenAPISpec | null {
    return this.spec;
  }

  getBaseUrl(): string {
    if (!this.spec?.servers?.length) {
      return '';
    }
    return this.spec.servers[0].url;
  }

  getInfo() {
    return this.spec?.info || { title: 'API', version: '1.0.0' };
  }

  private extractEndpoints(): ParsedEndpoint[] {
    if (!this.spec?.paths) {
      return [];
    }

    const endpoints: ParsedEndpoint[] = [];
    const supportedMethods = ['get', 'post'] as const;

    Object.entries(this.spec.paths).forEach(([path, pathItem]) => {
      if (!pathItem) return;

      supportedMethods.forEach((method) => {
        const operation = pathItem[method];
        if (!operation) return;

        const endpoint: ParsedEndpoint = {
          id: `${method.toUpperCase()}_${path.replace(/[^a-zA-Z0-9]/g, '_')}`,
          method: method.toUpperCase() as 'GET' | 'POST',
          path,
          summary: operation.summary,
          description: operation.description,
          parameters: this.resolveParameters(pathItem, operation),
          requestBody: operation.requestBody,
          responses: operation.responses,
          security: operation.security || this.spec?.security
        };

        endpoints.push(endpoint);
      });
    });

    return endpoints.sort((a, b) => {
      // Sort by method (GET first), then by path
      if (a.method !== b.method) {
        return a.method === 'GET' ? -1 : 1;
      }
      return a.path.localeCompare(b.path);
    });
  }

  private resolveParameters(pathItem: PathItem, operation: Operation) {
    // Combine path-level and operation-level parameters
    const pathParams = (pathItem as any).parameters || [];
    const operationParams = operation.parameters || [];

    // Operation parameters override path parameters with same name/in combination
    const paramMap = new Map();

    [...pathParams, ...operationParams].forEach(param => {
      const key = `${param.name}_${param.in}`;
      paramMap.set(key, param);
    });

    return Array.from(paramMap.values());
  }

  getSecuritySchemes() {
    return this.spec?.components?.securitySchemes || {};
  }

  resolveSecurityRequirements(security?: any[]) {
    if (!security?.length) return [];

    const schemes = this.getSecuritySchemes();
    const resolved = [];

    for (const requirement of security) {
      for (const [schemeName, scopes] of Object.entries(requirement)) {
        const scheme = schemes[schemeName];
        if (scheme) {
          resolved.push({
            name: schemeName,
            scheme,
            scopes
          });
        }
      }
    }

    return resolved;
  }
}

export const parser = new OpenAPIParser();