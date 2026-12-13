import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

const uploadBuffer = (buffer) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'rangstudios/products', resource_type: 'image' },
      (err, result) => (err ? reject(err) : resolve(result.secure_url))
    );
    stream.end(buffer);
  });

// Uploads every file in the request and returns their permanent https links
export const uploadImagesToCloud = (files = []) => {
  if (!files.length) return Promise.resolve([]);
  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    return Promise.reject(new Error('Image storage is not configured (Cloudinary keys missing)'));
  }
  return Promise.all(files.map((f) => uploadBuffer(f.buffer)));
};