import { useState, useRef } from 'react';
import { Upload, Link, FileText, AlertCircle, Loader2 } from 'lucide-react';

interface SpecUploaderProps {
  onSpecLoaded: (spec: string) => void;
  onSpecFromUrl: (url: string) => void;
  isLoading: boolean;
  error: string | null;
}

export default function SpecUploader({ onSpecLoaded, onSpecFromUrl, isLoading, error }: SpecUploaderProps) {
  const [dragActive, setDragActive] = useState(false);
  const [specUrl, setSpecUrl] = useState('');
  const [specText, setSpecText] = useState('');
  const [activeTab, setActiveTab] = useState<'upload' | 'url' | 'paste'>('upload');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleFile = (file: File) => {
    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      alert('File too large. Please select a file smaller than 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (content) {
        onSpecLoaded(content);
      }
    };
    reader.readAsText(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (specUrl.trim()) {
      onSpecFromUrl(specUrl.trim());
    }
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (specText.trim()) {
      onSpecLoaded(specText.trim());
    }
  };

  // Sample URLs for demonstration
  const sampleUrls = [
    {
      name: 'JSONPlaceholder API',
      url: 'https://jsonplaceholder.typicode.com/swagger.json',
    },
    {
      name: 'OpenWeatherMap API',
      url: 'https://raw.githubusercontent.com/APIs-guru/openapi-directory/main/APIs/openweathermap.org/2.5/openapi.yaml',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-medium text-red-800">Error</h3>
            <p className="text-red-700 mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
        <button
          onClick={() => setActiveTab('upload')}
          className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
            activeTab === 'upload'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <Upload className="h-4 w-4 inline mr-2" />
          Upload File
        </button>
        <button
          onClick={() => setActiveTab('url')}
          className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
            activeTab === 'url'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <Link className="h-4 w-4 inline mr-2" />
          From URL
        </button>
        <button
          onClick={() => setActiveTab('paste')}
          className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
            activeTab === 'paste'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <FileText className="h-4 w-4 inline mr-2" />
          Paste Text
        </button>
      </div>

      {/* Tab Content */}
      <div className="card p-8">
        {activeTab === 'upload' && (
          <div>
            <div
              className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
                dragActive
                  ? 'border-primary-400 bg-primary-50'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <Upload className="mx-auto h-12 w-12 text-gray-400" />
              <div className="mt-4">
                <p className="text-lg font-medium text-gray-900">
                  Drop your OpenAPI spec here
                </p>
                <p className="text-gray-600 mt-2">
                  or{' '}
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="text-primary-600 hover:text-primary-700 font-medium"
                  >
                    browse to upload
                  </button>
                </p>
                <p className="text-sm text-gray-500 mt-2">
                  Supports JSON and YAML formats (max 5MB)
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,.yaml,.yml"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          </div>
        )}

        {activeTab === 'url' && (
          <div>
            <form onSubmit={handleUrlSubmit} className="space-y-4">
              <div>
                <label htmlFor="spec-url" className="block text-sm font-medium text-gray-700 mb-2">
                  OpenAPI Specification URL
                </label>
                <input
                  id="spec-url"
                  type="url"
                  value={specUrl}
                  onChange={(e) => setSpecUrl(e.target.value)}
                  placeholder="https://api.example.com/openapi.json"
                  className="input-field"
                  disabled={isLoading}
                />
              </div>
              <button
                type="submit"
                disabled={!specUrl.trim() || isLoading}
                className="btn-primary w-full"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Loading...
                  </>
                ) : (
                  'Load from URL'
                )}
              </button>
            </form>

            {/* Sample URLs */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <p className="text-sm font-medium text-gray-700 mb-3">Try these examples:</p>
              <div className="space-y-2">
                {sampleUrls.map((sample) => (
                  <button
                    key={sample.name}
                    onClick={() => {
                      setSpecUrl(sample.url);
                      onSpecFromUrl(sample.url);
                    }}
                    className="block w-full text-left px-3 py-2 text-sm bg-gray-50 hover:bg-gray-100 rounded-md transition-colors"
                    disabled={isLoading}
                  >
                    <div className="font-medium text-gray-900">{sample.name}</div>
                    <div className="text-gray-500 text-xs mt-1 truncate">{sample.url}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'paste' && (
          <div>
            <form onSubmit={handleTextSubmit} className="space-y-4">
              <div>
                <label htmlFor="spec-text" className="block text-sm font-medium text-gray-700 mb-2">
                  Paste OpenAPI Specification
                </label>
                <textarea
                  id="spec-text"
                  rows={12}
                  value={specText}
                  onChange={(e) => setSpecText(e.target.value)}
                  placeholder="Paste your OpenAPI JSON or YAML here..."
                  className="input-field font-mono text-sm resize-none"
                  disabled={isLoading}
                />
              </div>
              <button
                type="submit"
                disabled={!specText.trim() || isLoading}
                className="btn-primary w-full"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Processing...
                  </>
                ) : (
                  'Parse Specification'
                )}
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Features */}
      <div className="grid md:grid-cols-3 gap-6 mt-12">
        <div className="text-center">
          <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-3">
            <Upload className="h-6 w-6 text-primary-600" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">Zero Setup</h3>
          <p className="text-gray-600 text-sm">
            No accounts, no installation. Just drop your OpenAPI spec and start testing.
          </p>
        </div>
        <div className="text-center">
          <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-3">
            <FileText className="h-6 w-6 text-primary-600" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">Live Testing</h3>
          <p className="text-gray-600 text-sm">
            Make real API requests with authentication and see formatted responses.
          </p>
        </div>
        <div className="text-center">
          <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-3">
            <Link className="h-6 w-6 text-primary-600" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">Export & Share</h3>
          <p className="text-gray-600 text-sm">
            Generate curl commands and share your playground with teammates.
          </p>
        </div>
      </div>
    </div>
  );
}