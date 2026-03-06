import type { ParsedEndpoint } from '../types/openapi';

interface EndpointListProps {
  endpoints: ParsedEndpoint[];
  selectedEndpoint: ParsedEndpoint | null;
  onSelect: (endpoint: ParsedEndpoint) => void;
}

export default function EndpointList({ endpoints, selectedEndpoint, onSelect }: EndpointListProps) {
  const groupedEndpoints = endpoints.reduce((groups, endpoint) => {
    if (!groups[endpoint.method]) {
      groups[endpoint.method] = [];
    }
    groups[endpoint.method].push(endpoint);
    return groups;
  }, {} as Record<string, ParsedEndpoint[]>);

  const getMethodColor = (method: string) => {
    switch (method) {
      case 'GET':
        return 'text-green-700 bg-green-100';
      case 'POST':
        return 'text-blue-700 bg-blue-100';
      case 'PUT':
        return 'text-orange-700 bg-orange-100';
      case 'DELETE':
        return 'text-red-700 bg-red-100';
      default:
        return 'text-gray-700 bg-gray-100';
    }
  };

  if (endpoints.length === 0) {
    return (
      <div className="text-center text-gray-500 py-8">
        <p>No endpoints found</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {Object.entries(groupedEndpoints).map(([method, methodEndpoints]) => (
        <div key={method}>
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
            {method} ({methodEndpoints.length})
          </h3>
          <div className="space-y-1">
            {methodEndpoints.map((endpoint) => (
              <button
                key={endpoint.id}
                onClick={() => onSelect(endpoint)}
                className={`w-full text-left p-3 rounded-lg border transition-colors ${
                  selectedEndpoint?.id === endpoint.id
                    ? 'border-primary-200 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded ${getMethodColor(
                      endpoint.method
                    )}`}
                  >
                    {endpoint.method}
                  </span>
                </div>
                <div className="font-mono text-sm text-gray-900 mb-1">
                  {endpoint.path}
                </div>
                {endpoint.summary && (
                  <div className="text-sm text-gray-600 line-clamp-2">
                    {endpoint.summary}
                  </div>
                )}
                {endpoint.parameters && endpoint.parameters.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {endpoint.parameters.slice(0, 3).map((param) => (
                      <span
                        key={param.name}
                        className="inline-flex items-center px-2 py-0.5 text-xs bg-gray-100 text-gray-700 rounded"
                      >
                        {param.name}
                        {param.required && <span className="text-red-500 ml-1">*</span>}
                      </span>
                    ))}
                    {endpoint.parameters.length > 3 && (
                      <span className="inline-flex items-center px-2 py-0.5 text-xs bg-gray-100 text-gray-500 rounded">
                        +{endpoint.parameters.length - 3} more
                      </span>
                    )}
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}