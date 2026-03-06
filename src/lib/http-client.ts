import type { ApiRequest, ApiResponse, AuthConfig } from '../types/openapi';

export class HttpClient {
  private static REQUEST_TIMEOUT = 30000; // 30 seconds

  static async makeRequest(
    baseUrl: string,
    endpoint: string,
    method: 'GET' | 'POST',
    parameters: Record<string, any>,
    requestBody: any,
    authConfig: AuthConfig
  ): Promise<ApiResponse> {
    try {
      const url = this.buildUrl(baseUrl, endpoint, parameters, authConfig);
      const headers = this.buildHeaders(authConfig, requestBody);
      const body = this.buildBody(requestBody, method);

      const request: ApiRequest = {
        url: url.toString(),
        method,
        headers,
        body
      };

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.REQUEST_TIMEOUT);

      const response = await fetch(request.url, {
        method: request.method,
        headers: request.headers,
        body: request.body,
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      const responseHeaders = this.extractHeaders(response.headers);
      const responseBody = await this.extractBody(response);

      return {
        status: response.status,
        statusText: response.statusText,
        headers: responseHeaders,
        body: responseBody,
        timestamp: Date.now()
      };

    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('Request timed out after 30 seconds');
      }
      throw new Error(`Request failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private static buildUrl(
    baseUrl: string,
    endpoint: string,
    parameters: Record<string, any>,
    authConfig: AuthConfig
  ): URL {
    // Replace path parameters
    let finalPath = endpoint;
    const queryParams = new URLSearchParams();

    Object.entries(parameters).forEach(([key, value]) => {
      if (value === undefined || value === '') return;

      if (endpoint.includes(`{${key}}`)) {
        // Path parameter
        finalPath = finalPath.replace(`{${key}}`, encodeURIComponent(String(value)));
      } else {
        // Query parameter
        queryParams.append(key, String(value));
      }
    });

    // Add API key as query parameter if configured
    if (authConfig.type === 'apiKey' &&
        authConfig.keyLocation === 'query' &&
        authConfig.keyName &&
        authConfig.apiKey) {
      queryParams.append(authConfig.keyName, authConfig.apiKey);
    }

    const fullUrl = new URL(finalPath, baseUrl);

    // Append query parameters
    queryParams.forEach((value, key) => {
      fullUrl.searchParams.append(key, value);
    });

    return fullUrl;
  }

  private static buildHeaders(authConfig: AuthConfig, requestBody?: any): Record<string, string> {
    const headers: Record<string, string> = {
      'Accept': 'application/json',
      'User-Agent': 'API-Playground-Builder/1.0'
    };

    // Add Content-Type for POST requests with body
    if (requestBody !== undefined) {
      headers['Content-Type'] = 'application/json';
    }

    // Add authentication headers
    if (authConfig.type === 'bearer' && authConfig.bearerToken) {
      headers['Authorization'] = `Bearer ${authConfig.bearerToken}`;
    } else if (authConfig.type === 'apiKey' &&
               authConfig.keyLocation === 'header' &&
               authConfig.keyName &&
               authConfig.apiKey) {
      headers[authConfig.keyName] = authConfig.apiKey;
    }

    return headers;
  }

  private static buildBody(requestBody: any, method: string): string | undefined {
    if (method === 'GET' || !requestBody) {
      return undefined;
    }

    try {
      return JSON.stringify(requestBody);
    } catch (error) {
      throw new Error(`Failed to serialize request body: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private static extractHeaders(headers: Headers): Record<string, string> {
    const result: Record<string, string> = {};
    headers.forEach((value, key) => {
      result[key.toLowerCase()] = value;
    });
    return result;
  }

  private static async extractBody(response: Response): Promise<string> {
    const contentType = response.headers.get('content-type') || '';

    try {
      if (contentType.includes('application/json')) {
        const json = await response.json();
        return JSON.stringify(json, null, 2);
      } else {
        return await response.text();
      }
    } catch (error) {
      // If we can't parse the body, return as text
      try {
        return await response.text();
      } catch (readError) {
        return `[Unable to read response body: ${readError instanceof Error ? readError.message : 'Unknown error'}]`;
      }
    }
  }

  static generateCurlCommand(
    baseUrl: string,
    endpoint: string,
    method: 'GET' | 'POST',
    parameters: Record<string, any>,
    requestBody: any,
    authConfig: AuthConfig
  ): string {
    try {
      const url = this.buildUrl(baseUrl, endpoint, parameters, authConfig);
      const headers = this.buildHeaders(authConfig, requestBody);
      const body = this.buildBody(requestBody, method);

      let curl = `curl -X ${method}`;

      // Add headers
      Object.entries(headers).forEach(([key, value]) => {
        curl += ` \\\n  -H "${key}: ${value}"`;
      });

      // Add body for POST requests
      if (body) {
        const escapedBody = body.replace(/"/g, '\\"');
        curl += ` \\\n  -d "${escapedBody}"`;
      }

      // Add URL
      curl += ` \\\n  "${url.toString()}"`;

      return curl;
    } catch (error) {
      return `# Error generating curl command: ${error instanceof Error ? error.message : 'Unknown error'}`;
    }
  }
}