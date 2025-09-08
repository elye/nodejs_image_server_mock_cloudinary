#!/usr/bin/env node
import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

// Load environment variables
dotenv.config();

const { CLOUDINARY_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, CLOUDINARY_FOLDER } = process.env;

if (!CLOUDINARY_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET || !CLOUDINARY_FOLDER) {
  console.error('❌ Missing Cloudinary credentials. Please set CLOUDINARY_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, and CLOUDINARY_FOLDER in your .env file.');
  process.exit(1);
}

cloudinary.config({
  cloud_name: CLOUDINARY_NAME,
  api_key: CLOUDINARY_API_KEY,
  api_secret: CLOUDINARY_API_SECRET
});

function isImage(file) {
  return /\.(jpg|jpeg|png|gif|webp)$/i.test(file);
}

async function uploadFile(filePath, folder) {
  try {
    const originalFileName = path.basename(filePath, path.extname(filePath)); // filename without extension
    const result = await cloudinary.uploader.upload(filePath, { 
      folder,
      public_id: originalFileName
    });
    console.log(`✅ Uploaded: ${filePath}`);
    console.log(result.secure_url);
    return result.secure_url;
  } catch (err) {
    console.error(`❌ Failed to upload ${filePath}:`, err.message);
  }
}

async function uploadFromFolder(folderPath, cloudFolder) {
  const files = fs.readdirSync(folderPath);
  for (const file of files) {
    const fullPath = path.join(folderPath, file);
    if (fs.statSync(fullPath).isFile() && isImage(file)) {
      await uploadFile(fullPath, cloudFolder);
    }
  }
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.error('Usage: node upload-to-cloudinary.js <folder|filename> [cloud_folder]');
    process.exit(1);
  }
  const inputPath = args[0];
  const cloudFolder = args[1] || CLOUDINARY_FOLDER;
  if (!fs.existsSync(inputPath)) {
    console.error('❌ Path does not exist:', inputPath);
    process.exit(1);
  }
  if (fs.statSync(inputPath).isDirectory()) {
    await uploadFromFolder(inputPath, cloudFolder);
  } else {
    await uploadFile(inputPath, cloudFolder);
  }
}

main();
