import { useState, useEffect } from 'react';
import { parser } from './lib/openapi-parser';
import type { ParsedEndpoint, AuthConfig, ApiResponse } from './types/openapi';

import SpecUploader from './components/SpecUploader';
import EndpointList from './components/EndpointList';
import RequestBuilder from './components/RequestBuilder';
import ResponseViewer from './components/ResponseViewer';
import AuthConfigComponent from './components/AuthConfig';

function App() {
  const [endpoints, setEndpoints] = useState<ParsedEndpoint[]>([]);
  const [selectedEndpoint, setSelectedEndpoint] = useState<ParsedEndpoint | null>(null);
  const [authConfig, setAuthConfig] = useState<AuthConfig>({ type: 'none' });
  const [response, setResponse] = useState<ApiResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [baseUrl, setBaseUrl] = useState<string>('');
  const [apiInfo, setApiInfo] = useState<{ title: string; description?: string } | null>(null);

  // Load auth config from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('api-playground-auth');
      if (saved) {
        const parsed = JSON.parse(saved);
        setAuthConfig(parsed);
      }
    } catch (error) {
      console.warn('Failed to load saved auth config:', error);
    }
  }, []);

  // Save auth config to localStorage when it changes
  useEffect(() => {
    try {
      localStorage.setItem('api-playground-auth', JSON.stringify(authConfig));
    } catch (error) {
      console.warn('Failed to save auth config:', error);
    }
  }, [authConfig]);

  const handleSpecLoaded = async (specText: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const parsedEndpoints = await parser.parseFromText(specText);
      setEndpoints(parsedEndpoints);
      setSelectedEndpoint(parsedEndpoints[0] || null);
      setBaseUrl(parser.getBaseUrl());
      setApiInfo(parser.getInfo());
      setResponse(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse OpenAPI specification');
      setEndpoints([]);
      setSelectedEndpoint(null);
      setBaseUrl('');
      setApiInfo(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSpecFromUrl = async (url: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const parsedEndpoints = await parser.parseFromUrl(url);
      setEndpoints(parsedEndpoints);
      setSelectedEndpoint(parsedEndpoints[0] || null);
      setBaseUrl(parser.getBaseUrl());
      setApiInfo(parser.getInfo());
      setResponse(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load OpenAPI specification from URL');
      setEndpoints([]);
      setSelectedEndpoint(null);
      setBaseUrl('');
      setApiInfo(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResponse = (newResponse: ApiResponse) => {
    setResponse(newResponse);
  };

  const clearAll = () => {
    setEndpoints([]);
    setSelectedEndpoint(null);
    setResponse(null);
    setError(null);
    setBaseUrl('');
    setApiInfo(null);
  };

  if (endpoints.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-2xl font-bold text-gray-900">API Playground Builder</h1>
            <p className="text-gray-600 mt-1">
              Transform static API docs into interactive playgrounds instantly
            </p>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-6 py-12">
          <SpecUploader
            onSpecLoaded={handleSpecLoaded}
            onSpecFromUrl={handleSpecFromUrl}
            isLoading={isLoading}
            error={error}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              {apiInfo?.title || 'API Playground'}
            </h1>
            {apiInfo?.description && (
              <p className="text-sm text-gray-600 mt-1">{apiInfo.description}</p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <AuthConfigComponent authConfig={authConfig} onChange={setAuthConfig} />
            <button
              onClick={clearAll}
              className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
            >
              Load Different Spec
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside className="w-80 bg-white border-r border-gray-200 flex-shrink-0 overflow-y-auto">
          <div className="p-4">
            <h2 className="text-sm font-semibold text-gray-900 mb-3">
              Endpoints ({endpoints.length})
            </h2>
            <EndpointList
              endpoints={endpoints}
              selectedEndpoint={selectedEndpoint}
              onSelect={setSelectedEndpoint}
            />
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {selectedEndpoint ? (
            <>
              {/* Request Builder */}
              <div className="flex-shrink-0 border-b border-gray-200">
                <RequestBuilder
                  endpoint={selectedEndpoint}
                  baseUrl={baseUrl}
                  authConfig={authConfig}
                  onResponse={handleResponse}
                />
              </div>

              {/* Response Viewer */}
              <div className="flex-1 overflow-hidden">
                <ResponseViewer response={response} />
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <p className="text-lg font-medium mb-2">Select an endpoint to get started</p>
                <p className="text-sm">Choose an endpoint from the sidebar to test it</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;