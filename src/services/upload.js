'use strict';

const cloudinary = require('../config/cloudinary');
const { Readable } = require('stream');

/**
 * Upload a buffer to Cloudinary.
 * @param {Buffer} buffer       - File buffer from multer memoryStorage
 * @param {string} folder       - Cloudinary folder path
 * @param {string} resourceType - "image" | "raw" | "auto"
 * @returns {Promise<{ url: string, public_id: string }>}
 */
function uploadBuffer(buffer, folder = 'dr-cashless', resourceType = 'auto') {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve({ url: result.secure_url, public_id: result.public_id });
      }
    );

    const readable = new Readable();
    readable.push(buffer);
    readable.push(null);
    readable.pipe(uploadStream);
  });
}

/**
 * Delete a file from Cloudinary by its public_id.
 * @param {string} publicId
 * @returns {Promise<object>}
 */
async function deleteFile(publicId) {
  return cloudinary.uploader.destroy(publicId);
}

module.exports = { uploadBuffer, deleteFile };
