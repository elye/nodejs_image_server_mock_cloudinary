#!/usr/bin/env node
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.MOCK_PORT || 3001;

// Base directory for images
const IMAGES_BASE = path.join(__dirname, 'project');

// CORS middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  next();
});

// Serve static files from the project directory
app.use('/project', express.static(IMAGES_BASE));

// Mock Cloudinary URL structure: /image/upload/{folder}/{subfolder}/{filename}
app.get('/image/upload/:folder/:subfolder/:filename', (req, res) => {
  const { folder, subfolder, filename } = req.params;
  
  // Since IMAGES_BASE already points to 'project/', we need to handle the path correctly
  let filePath;
  if (folder === 'project') {
    // For project/malaysian-foods, use IMAGES_BASE/malaysian-foods
    filePath = path.join(IMAGES_BASE, subfolder, filename);
  } else {
    // For other structures, use the full path
    filePath = path.join(IMAGES_BASE, folder, subfolder, filename);
  }
  
  // Check if file exists
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ 
      error: 'Image not found',
      message: `File ${filename} not found in folder ${folder}/${subfolder}`
    });
  }
  
  // Set appropriate content type based on file extension
  const ext = path.extname(filename).toLowerCase();
  const contentTypes = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.webp': 'image/webp'
  };
  
  const contentType = contentTypes[ext] || 'application/octet-stream';
  res.setHeader('Content-Type', contentType);
  
  // Send the file
  res.sendFile(filePath);
});

// Mock Cloudinary transformations (basic support)
app.get('/image/upload/:transformations/:folder/:subfolder/:filename', (req, res) => {
  const { transformations, folder, subfolder, filename } = req.params;
  
  // For now, ignore transformations and serve original file
  // In a more complete mock, you could parse transformations and apply them
  console.log(`🔄 Requested transformations: ${transformations} (ignored in mock)`);
  
  // Since IMAGES_BASE already points to 'project/', we need to handle the path correctly
  let filePath;
  if (folder === 'project') {
    // For project/malaysian-foods, use IMAGES_BASE/malaysian-foods
    filePath = path.join(IMAGES_BASE, subfolder, filename);
  } else {
    // For other structures, use the full path
    filePath = path.join(IMAGES_BASE, folder, subfolder, filename);
  }
  
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ 
      error: 'Image not found',
      message: `File ${filename} not found in folder ${folder}/${subfolder}`
    });
  }
  
  const ext = path.extname(filename).toLowerCase();
  const contentTypes = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.webp': 'image/webp'
  };
  
  const contentType = contentTypes[ext] || 'application/octet-stream';
  res.setHeader('Content-Type', contentType);
  
  res.sendFile(filePath);
});

// List available images endpoint
app.get('/api/images/:folder/:subfolder?', (req, res) => {
  const folder = req.params.folder;
  const subfolder = req.params.subfolder;
  
  let folderPath;
  if (subfolder) {
    // For /api/images/project/malaysian-foods, we want IMAGES_BASE/malaysian-foods
    // since IMAGES_BASE already points to project/
    folderPath = path.join(IMAGES_BASE, subfolder);
  } else {
    // For /api/images/malaysian-foods, we want IMAGES_BASE/malaysian-foods
    folderPath = path.join(IMAGES_BASE, folder);
  }
  
  if (!fs.existsSync(folderPath)) {
    return res.status(404).json({ 
      error: 'Folder not found',
      message: `Folder ${subfolder ? `${folder}/${subfolder}` : folder} not found`
    });
  }
  
  try {
    const files = fs.readdirSync(folderPath)
      .filter(file => {
        const stat = fs.statSync(path.join(folderPath, file));
        return stat.isFile() && /\.(jpg|jpeg|png|gif|webp)$/i.test(file);
      })
      .map(file => ({
        filename: file,
        url: `http://localhost:${PORT}/image/upload/${folder}/${subfolder || folder}/${file}`,
        mockCloudinaryUrl: `http://localhost:${PORT}/image/upload/${folder}/${subfolder || folder}/${file}`
      }));
    
    res.json({
      folder: subfolder ? `${folder}/${subfolder}` : folder,
      count: files.length,
      images: files
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Failed to read folder',
      message: error.message
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    service: 'Mock Cloudinary Image Service',
    port: PORT,
    timestamp: new Date().toISOString()
  });
});

// Root endpoint with service info
app.get('/', (req, res) => {
  res.json({
    service: 'Mock Cloudinary Image Service',
    description: 'Local development server that mimics Cloudinary image serving',
    endpoints: {
      health: '/health',
      images: '/api/images/:folder/:subfolder',
      serve: '/image/upload/{folder}/{subfolder}/{filename}',
      serveWithTransformations: '/image/upload/{transformations}/{folder}/{subfolder}/{filename}'
    },
    examples: {
      listImages: `http://localhost:${PORT}/api/images/project/malaysian-foods`,
      serveImage: `http://localhost:${PORT}/image/upload/project/malaysian-foods/laksa.webp`,
      withTransformations: `http://localhost:${PORT}/image/upload/w_300,h_200,c_fill/project/malaysian-foods/laksa.webp`
    }
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Mock Cloudinary Image Service running on http://localhost:${PORT}`);
  console.log(`📁 Serving images from: ${IMAGES_BASE}`);
  console.log(`🔍 Available endpoints:`);
  console.log(`   Health: http://localhost:${PORT}/health`);
  console.log(`   List images: http://localhost:${PORT}/api/images/project/malaysian-foods`);
  console.log(`   Example image: http://localhost:${PORT}/image/upload/project/malaysian-foods/laksa.webp`);
  console.log(`   With transformations: http://localhost:${PORT}/image/upload/w_300,h_200,c_fill/project/malaysian-foods/laksa.webp`);
});

export default app;
