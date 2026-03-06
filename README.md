# API Playground Builder

Instantly create shareable API testing playgrounds from OpenAPI specifications. Drop in your swagger.json, get a beautiful interactive testing environment.

![API Playground Builder](https://via.placeholder.com/800x400/3B82F6/FFFFFF?text=API+Playground+Builder)

## ✨ Features

- **Zero Setup** - No accounts, no installation required
- **Live Testing** - Make real API requests with authentication
- **Beautiful UI** - Clean, professional interface vs generic Swagger
- **Export & Share** - Generate curl commands and share playground URLs
- **Mobile Friendly** - Responsive design works on all devices
- **Privacy First** - All data stored locally in your browser

## 🚀 Quick Start

1. **Upload your OpenAPI spec** - Drag-drop JSON/YAML or paste URL
2. **Configure authentication** - Add API keys or bearer tokens
3. **Test endpoints** - Fill parameters, send requests, see responses
4. **Export curl** - Copy commands for your code

## 📋 Supported Features

### OpenAPI Support
- ✅ OpenAPI 3.0 JSON and YAML formats
- ✅ GET and POST endpoints
- ✅ Query, path, and header parameters
- ✅ Request bodies (JSON)
- ✅ Response schemas and examples

### Authentication
- ✅ API Key (header or query parameter)
- ✅ Bearer Token authentication
- ✅ No authentication
- ⏳ OAuth 2.0 (coming soon)

### Request Types
- ✅ Query parameters with validation
- ✅ Path parameters with substitution
- ✅ JSON request bodies
- ⏳ Form data (coming soon)
- ⏳ File uploads (coming soon)

## 🛠️ Development

### Prerequisites
- Node.js 18+
- npm or yarn

### Setup
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Tech Stack
- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **HTTP**: Native Fetch API
- **Parsing**: js-yaml for YAML support

## 📁 Project Structure

```
src/
├── components/           # React components
│   ├── SpecUploader.tsx    # Upload/paste OpenAPI specs
│   ├── EndpointList.tsx    # Sidebar endpoint navigation
│   ├── AuthConfig.tsx      # Authentication configuration
│   ├── RequestBuilder.tsx  # Parameter forms and request UI
│   └── ResponseViewer.tsx  # Response display with formatting
├── lib/                 # Core libraries
│   ├── openapi-parser.ts   # OpenAPI spec parsing
│   └── http-client.ts      # HTTP request handling
├── types/               # TypeScript definitions
│   └── openapi.ts          # OpenAPI and app types
└── App.tsx             # Main application component
```

## 🔧 Configuration

### Authentication Storage
API keys and tokens are stored securely in your browser's localStorage:
- Never sent to external servers
- Automatically populated on return visits
- Clear browser data to remove stored credentials

### CORS Support
The app handles CORS by making requests directly from your browser. Some APIs may require:
- CORS headers allowing your domain
- Using a CORS proxy for development
- Running the API with relaxed CORS settings

## 🌐 Deployment

### Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Production deployment
vercel --prod
```

### Netlify
```bash
# Build the app
npm run build

# Deploy dist/ folder to Netlify
```

### Static Hosting
The built app is a static site that can be hosted anywhere:
- GitHub Pages
- AWS S3 + CloudFront
- Any static hosting provider

## 🧪 Testing with Sample APIs

Try these public APIs to test the playground:

### JSONPlaceholder (REST API)
```
https://jsonplaceholder.typicode.com/swagger.json
```

### OpenWeatherMap
```
https://raw.githubusercontent.com/APIs-guru/openapi-directory/main/APIs/openweathermap.org/2.5/openapi.yaml
```

### Stripe API (Public endpoints)
Upload the Stripe OpenAPI spec from their documentation.

## 🔒 Privacy & Security

- **No data collection** - We don't track usage or store personal data
- **Local storage only** - API keys never leave your browser
- **Client-side processing** - OpenAPI specs parsed locally
- **HTTPS required** - All API requests use secure connections

## 🚧 Limitations

Current version supports:
- GET and POST methods only
- Basic authentication (API key, Bearer token)
- JSON request/response bodies
- OpenAPI 3.0 specifications

Future versions will add:
- PUT, DELETE, PATCH methods
- OAuth 2.0 authentication
- Form data and file uploads
- GraphQL support
- Request history and collections

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

## 🆘 Support

Having issues? Check these common solutions:

### OpenAPI spec won't parse
- Ensure valid JSON/YAML format
- Verify OpenAPI 3.0+ specification
- Check file size (5MB maximum)

### API requests failing
- Verify CORS settings on target API
- Check authentication credentials
- Ensure valid parameter values

### Authentication not working
- Confirm API key format and location (header vs query)
- Verify bearer token format
- Check API documentation for auth requirements

---

**Built with ❤️ by [Foundry AI](https://github.com/foundry-ai)**

Transform your API documentation from static to interactive in seconds!