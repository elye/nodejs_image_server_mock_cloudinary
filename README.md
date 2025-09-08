# Image Service: Cloudinary Uploader & Mock Service

A Node.js service for uploading images to Cloudinary and serving them locally during development.

## Features

- 📁 Upload single files or entire folders to Cloudinary
- 🖥️ Mock local image service for development
- 🌐 API endpoints for listing and serving images
- 🔄 CORS enabled for cross-origin requests

## Setup

1. Copy `.env.example` to `.env` and fill in your Cloudinary credentials:
   ```bash
   cp .env.example .env
   # Edit .env and set your actual Cloudinary credentials
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

## Usage

### Upload to Cloudinary

#### Upload a single file
```bash
node upload-to-cloudinary.js path/to/image.webp
```
Or using npm:
```bash
npm run upload -- path/to/image.webp
```

#### Upload all images in a folder
```bash
node upload-to-cloudinary.js ./folder/ "project/malaysian-foods"
```
Or using npm:
```bash
npm run upload -- ./folder/ "project/malaysian-foods"
```

### Mock Image Service

Start the mock service for local development:
```bash
npm run mock
# or
npm run dev
```

The mock service runs on `http://localhost:3001` by default.

## URL Examples

### Mock Service URLs (Development)
```
# Basic image serving
http://localhost:3001/image/upload/project/malaysian-foods/laksa.webp

# With transformations
http://localhost:3001/image/upload/w_300,h_200,c_fill/project/malaysian-foods/laksa.webp

# List images API
http://localhost:3001/api/images/project/malaysian-foods
```

### Real Cloudinary URLs (Production)
```
# Basic image serving
https://res.cloudinary.com/${CLOUDINARY_NAME}/image/upload/project/malaysian-foods/laksa.webp

# With transformations
https://res.cloudinary.com/${CLOUDINARY_NAME}/image/upload/w_300,h_200,c_fill/project/malaysian-foods/laksa.webp
```

## Mock Service Endpoints

- **Health Check**: `GET /health`
- **Service Info**: `GET /`
- **List Images**: `GET /api/images/:folder/:subfolder`
- **Serve Image**: `GET /image/upload/{folder}/{subfolder}/{filename}`
- **With Transformations**: `GET /image/upload/{transformations}/{folder}/{subfolder}/{filename}`

## Development Workflow

1. **Development**: Use mock service for fast local development
   ```bash
   npm run mock
   ```

2. **Production**: Upload to real Cloudinary
   ```bash
   npm run upload -- ./images/ "project/malaysian-foods"
   ```

## Environment Variables

```bash
# Required for Cloudinary uploads
CLOUDINARY_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLOUDINARY_FOLDER=project/malaysian-foods

# Optional: Mock service port (default: 3001)
MOCK_PORT=3001
```

## File Structure

```
image-service/
├── project/
│   └── malaysian-foods/      # Local image storage for mock service
├── upload-to-cloudinary.js   # Cloudinary upload script
├── mock-server.js            # Mock image service
├── package.json              # Dependencies and scripts
├── .env                      # Environment variables (create from .env.example)
└── README.md                 # This file
```

## Notes

- Only image files (`.jpg`, `.jpeg`, `.png`, `.gif`, `.webp`) are processed
- The mock service serves files from the `project/` directory
- Transformations in mock URLs are ignored (files served as-is)
- The second argument in upload commands is the Cloudinary folder (default: value from `CLOUDINARY_FOLDER` environment variable)

## API Testing

```bash
# Health check
curl http://localhost:3001/health

# List all images
curl http://localhost:3001/api/images/project/malaysian-foods

# Serve an image
curl http://localhost:3001/image/upload/project/malaysian-foods/laksa.webp

# With transformations (ignored in mock)
curl "http://localhost:3001/image/upload/w_300,h_200,c_fill/project/malaysian-foods/laksa.webp"
```
