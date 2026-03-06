import { useState } from 'react';
import { Send, Copy, Code, Loader2 } from 'lucide-react';
import { HttpClient } from '../lib/http-client';
import type { ParsedEndpoint, AuthConfig, ApiResponse, Parameter } from '../types/openapi';

interface RequestBuilderProps {
  endpoint: ParsedEndpoint;
  baseUrl: string;
  authConfig: AuthConfig;
  onResponse: (response: ApiResponse) => void;
}

export default function RequestBuilder({ endpoint, baseUrl, authConfig, onResponse }: RequestBuilderProps) {
  const [parameters, setParameters] = useState<Record<string, any>>({});
  const [requestBody, setRequestBody] = useState<string>('{}');
  const [isLoading, setIsLoading] = useState(false);
  const [showCurl, setShowCurl] = useState(false);

  const handleParameterChange = (paramName: string, value: any) => {
    setParameters(prev => ({
      ...prev,
      [paramName]: value
    }));
  };

  const handleRequestBodyChange = (value: string) => {
    setRequestBody(value);
  };

  const parseRequestBody = () => {
    if (!requestBody.trim() || endpoint.method === 'GET') {
      return undefined;
    }

    try {
      return JSON.parse(requestBody);
    } catch (error) {
      throw new Error(`Invalid JSON in request body: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const parsedBody = parseRequestBody();
      const response = await HttpClient.makeRequest(
        baseUrl,
        endpoint.path,
        endpoint.method,
        parameters,
        parsedBody,
        authConfig
      );
      onResponse(response);
    } catch (error) {
      // Create error response
      const errorResponse: ApiResponse = {
        status: 0,
        statusText: 'Request Failed',
        headers: {},
        body: error instanceof Error ? error.message : 'Unknown error occurred',
        timestamp: Date.now()
      };
      onResponse(errorResponse);
    } finally {
      setIsLoading(false);
    }
  };

  const generateCurlCommand = () => {
    try {
      const parsedBody = parseRequestBody();
      return HttpClient.generateCurlCommand(
        baseUrl,
        endpoint.path,
        endpoint.method,
        parameters,
        parsedBody,
        authConfig
      );
    } catch (error) {
      return `# Error generating curl command: ${error instanceof Error ? error.message : 'Unknown error'}`;
    }
  };

  const copyCurlCommand = () => {
    const curl = generateCurlCommand();
    navigator.clipboard.writeText(curl).then(() => {
      // Could show a toast notification here
    });
  };

  const renderParameterInput = (param: Parameter) => {
    const value = parameters[param.name] || '';

    const inputProps = {
      id: param.name,
      value,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
        handleParameterChange(param.name, e.target.value),
      className: 'input-field',
      placeholder: (param.schema.example as string) || `Enter ${param.name}`,
      required: param.required
    };

    switch (param.schema.type) {
      case 'integer':
      case 'number':
        return (
          <input
            {...inputProps}
            type="number"
            step={param.schema.type === 'number' ? 'any' : '1'}
            onChange={(e) =>
              handleParameterChange(
                param.name,
                param.schema.type === 'integer'
                  ? parseInt(e.target.value) || 0
                  : parseFloat(e.target.value) || 0
              )
            }
          />
        );
      case 'boolean':
        return (
          <select
            id={param.name}
            value={value}
            className="input-field"
            required={param.required}
            onChange={(e) =>
              handleParameterChange(param.name, e.target.value === 'true')
            }
          >
            <option value="">Select...</option>
            <option value="true">true</option>
            <option value="false">false</option>
          </select>
        );
      default:
        if (param.schema.enum) {
          return (
            <select
              id={param.name}
              value={value}
              className="input-field"
              required={param.required}
              onChange={(e) => handleParameterChange(param.name, e.target.value)}
            >
              <option value="">Select...</option>
              {param.schema.enum.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          );
        }
        return <input {...inputProps} type="text" />;
    }
  };

  const getMethodColor = (method: string) => {
    switch (method) {
      case 'GET':
        return 'text-green-700 bg-green-100';
      case 'POST':
        return 'text-blue-700 bg-blue-100';
      default:
        return 'text-gray-700 bg-gray-100';
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <span
            className={`inline-flex items-center px-2 py-1 text-sm font-medium rounded ${getMethodColor(
              endpoint.method
            )}`}
          >
            {endpoint.method}
          </span>
          <code className="text-lg font-mono text-gray-900">{endpoint.path}</code>
        </div>
        {endpoint.summary && (
          <p className="text-gray-600">{endpoint.summary}</p>
        )}
        {endpoint.description && (
          <p className="text-sm text-gray-500 mt-1">{endpoint.description}</p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Parameters */}
        {endpoint.parameters && endpoint.parameters.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Parameters</h3>
            <div className="grid gap-4">
              {endpoint.parameters.map((param) => (
                <div key={param.name}>
                  <label
                    htmlFor={param.name}
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    {param.name}
                    {param.required && <span className="text-red-500 ml-1">*</span>}
                    <span className="text-xs text-gray-500 ml-2">
                      ({param.in}) {param.schema.type}
                    </span>
                  </label>
                  {renderParameterInput(param)}
                  {param.description && (
                    <p className="text-xs text-gray-500 mt-1">{param.description}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Request Body */}
        {endpoint.method === 'POST' && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Request Body</h3>
            <div>
              <label
                htmlFor="request-body"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                JSON Body
              </label>
              <textarea
                id="request-body"
                rows={8}
                value={requestBody}
                onChange={(e) => handleRequestBodyChange(e.target.value)}
                className="input-field font-mono text-sm"
                placeholder='{\n  "key": "value"\n}'
              />
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Send Request
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowCurl(!showCurl)}
              className="btn-secondary"
            >
              <Code className="h-4 w-4 mr-2" />
              {showCurl ? 'Hide' : 'Show'} Curl
            </button>
          </div>

          {showCurl && (
            <button
              type="button"
              onClick={copyCurlCommand}
              className="btn-secondary"
            >
              <Copy className="h-4 w-4 mr-2" />
              Copy Curl
            </button>
          )}
        </div>

        {/* Curl Command */}
        {showCurl && (
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Curl Command</h4>
            <pre className="code-block text-xs">
              {generateCurlCommand()}
            </pre>
          </div>
        )}
      </form>
    </div>
  );
}