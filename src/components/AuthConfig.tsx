import { useState } from 'react';
import { Key, Eye, EyeOff, Settings } from 'lucide-react';
import type { AuthConfig as AuthConfigType } from '../types/openapi';

interface AuthConfigProps {
  authConfig: AuthConfigType;
  onChange: (config: AuthConfigType) => void;
}

export default function AuthConfig({ authConfig, onChange }: AuthConfigProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  const [showToken, setShowToken] = useState(false);

  const handleAuthTypeChange = (type: AuthConfigType['type']) => {
    onChange({
      ...authConfig,
      type,
      // Clear sensitive data when changing types
      ...(type !== 'apiKey' && { apiKey: undefined, keyLocation: undefined, keyName: undefined }),
      ...(type !== 'bearer' && { bearerToken: undefined }),
    });
  };

  const handleApiKeyChange = (key: string) => {
    onChange({ ...authConfig, apiKey: key });
  };

  const handleBearerTokenChange = (token: string) => {
    onChange({ ...authConfig, bearerToken: token });
  };

  const handleKeyLocationChange = (location: 'header' | 'query') => {
    onChange({ ...authConfig, keyLocation: location });
  };

  const handleKeyNameChange = (name: string) => {
    onChange({ ...authConfig, keyName: name });
  };

  const hasAuth = authConfig.type !== 'none' &&
    ((authConfig.type === 'apiKey' && authConfig.apiKey) ||
     (authConfig.type === 'bearer' && authConfig.bearerToken));

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-3 py-2 text-sm rounded-lg border transition-colors ${
          hasAuth
            ? 'border-green-200 bg-green-50 text-green-700'
            : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
        }`}
      >
        {hasAuth ? (
          <Key className="h-4 w-4" />
        ) : (
          <Settings className="h-4 w-4" />
        )}
        <span>
          {hasAuth ? 'Authenticated' : 'Configure Auth'}
        </span>
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setIsOpen(false)}
          />

          {/* Modal */}
          <div className="absolute right-0 top-full mt-2 w-96 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Authentication</h3>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="p-4 space-y-4">
              {/* Auth Type Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Authentication Type
                </label>
                <select
                  value={authConfig.type}
                  onChange={(e) => handleAuthTypeChange(e.target.value as AuthConfigType['type'])}
                  className="input-field"
                >
                  <option value="none">No Authentication</option>
                  <option value="apiKey">API Key</option>
                  <option value="bearer">Bearer Token</option>
                </select>
              </div>

              {/* API Key Configuration */}
              {authConfig.type === 'apiKey' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      API Key Name
                    </label>
                    <input
                      type="text"
                      value={authConfig.keyName || ''}
                      onChange={(e) => handleKeyNameChange(e.target.value)}
                      placeholder="e.g., X-API-Key, api_key"
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Location
                    </label>
                    <select
                      value={authConfig.keyLocation || 'header'}
                      onChange={(e) => handleKeyLocationChange(e.target.value as 'header' | 'query')}
                      className="input-field"
                    >
                      <option value="header">Header</option>
                      <option value="query">Query Parameter</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      API Key
                    </label>
                    <div className="relative">
                      <input
                        type={showApiKey ? 'text' : 'password'}
                        value={authConfig.apiKey || ''}
                        onChange={(e) => handleApiKeyChange(e.target.value)}
                        placeholder="Enter your API key"
                        className="input-field pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowApiKey(!showApiKey)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showApiKey ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Bearer Token Configuration */}
              {authConfig.type === 'bearer' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Bearer Token
                  </label>
                  <div className="relative">
                    <input
                      type={showToken ? 'text' : 'password'}
                      value={authConfig.bearerToken || ''}
                      onChange={(e) => handleBearerTokenChange(e.target.value)}
                      placeholder="Enter your bearer token"
                      className="input-field pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowToken(!showToken)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showToken ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Security Notice */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <div className="flex">
                  <div className="text-sm text-yellow-800">
                    <p className="font-medium mb-1">Privacy Notice</p>
                    <p>
                      Authentication data is stored locally in your browser and never sent to our servers.
                      Clear your browser data to remove stored credentials.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-gray-200">
              <button
                onClick={() => setIsOpen(false)}
                className="btn-primary w-full"
              >
                Save Configuration
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}