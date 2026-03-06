import { useState } from 'react';
import { Copy, Clock, CheckCircle, AlertCircle, XCircle } from 'lucide-react';
import type { ApiResponse } from '../types/openapi';

interface ResponseViewerProps {
  response: ApiResponse | null;
}

export default function ResponseViewer({ response }: ResponseViewerProps) {
  const [activeTab, setActiveTab] = useState<'body' | 'headers'>('body');

  if (!response) {
    return (
      <div className="h-full flex items-center justify-center text-gray-500">
        <div className="text-center">
          <Clock className="h-12 w-12 mx-auto mb-4 text-gray-400" />
          <h3 className="text-lg font-medium mb-2">No response yet</h3>
          <p className="text-sm">Send a request to see the response here</p>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: number) => {
    if (status === 0) return 'text-gray-600 bg-gray-100';
    if (status >= 200 && status < 300) return 'text-green-700 bg-green-100';
    if (status >= 300 && status < 400) return 'text-yellow-700 bg-yellow-100';
    if (status >= 400 && status < 500) return 'text-red-700 bg-red-100';
    if (status >= 500) return 'text-red-800 bg-red-200';
    return 'text-gray-600 bg-gray-100';
  };

  const getStatusIcon = (status: number) => {
    if (status === 0) return <AlertCircle className="h-4 w-4" />;
    if (status >= 200 && status < 300) return <CheckCircle className="h-4 w-4" />;
    if (status >= 400) return <XCircle className="h-4 w-4" />;
    return <Clock className="h-4 w-4" />;
  };

  const formatResponseTime = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    if (diff < 1000) return `${diff}ms`;
    return `${(diff / 1000).toFixed(1)}s`;
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      // Could show a toast notification here
    });
  };

  const formatJsonBody = (body: string) => {
    try {
      const parsed = JSON.parse(body);
      return JSON.stringify(parsed, null, 2);
    } catch {
      return body;
    }
  };

  const isJsonContent = (body: string, headers: Record<string, string>) => {
    const contentType = headers['content-type'] || '';
    return contentType.includes('application/json') || (
      body.trim().startsWith('{') || body.trim().startsWith('[')
    );
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Response Header */}
      <div className="flex-shrink-0 p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1 px-3 py-1 text-sm font-medium rounded ${getStatusColor(
                response.status
              )}`}
            >
              {getStatusIcon(response.status)}
              {response.status === 0 ? 'Error' : `${response.status} ${response.statusText}`}
            </span>
            <span className="text-sm text-gray-500">
              {formatResponseTime(response.timestamp)} ago
            </span>
          </div>
          <button
            onClick={() => copyToClipboard(response.body)}
            className="btn-secondary text-sm"
          >
            <Copy className="h-4 w-4 mr-1" />
            Copy
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex-shrink-0 border-b border-gray-200">
        <div className="flex">
          <button
            onClick={() => setActiveTab('body')}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'body'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Response Body
          </button>
          <button
            onClick={() => setActiveTab('headers')}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'headers'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Headers ({Object.keys(response.headers).length})
          </button>
        </div>
      </div>

      {/* Response Content */}
      <div className="flex-1 overflow-auto">
        {activeTab === 'body' && (
          <div className="h-full">
            {response.body ? (
              <pre className={`p-4 text-sm h-full overflow-auto ${
                isJsonContent(response.body, response.headers)
                  ? 'bg-gray-50'
                  : 'bg-gray-900 text-gray-100'
              }`}>
                {isJsonContent(response.body, response.headers)
                  ? formatJsonBody(response.body)
                  : response.body
                }
              </pre>
            ) : (
              <div className="p-4 text-gray-500 text-center">
                <p>No response body</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'headers' && (
          <div className="p-4">
            {Object.keys(response.headers).length > 0 ? (
              <div className="space-y-2">
                {Object.entries(response.headers).map(([key, value]) => (
                  <div key={key} className="grid grid-cols-3 gap-4 py-2 border-b border-gray-100 last:border-b-0">
                    <div className="font-medium text-gray-700 text-sm truncate">
                      {key}
                    </div>
                    <div className="col-span-2 text-gray-600 text-sm break-all">
                      {value}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-gray-500 text-center">
                <p>No response headers</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}