/**
 * STORAGE SERVICE — No AWS S3 required.
 * Files are stored locally in /uploads directory.
 * Swap uploadToS3() for any cloud provider (Cloudinary, S3, GCS) without changing controllers.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const UPLOAD_DIR = path.join(process.cwd(), 'uploads');

// Ensure uploads directory exists
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

/**
 * Save a file buffer to local disk
 * @returns {string} Public URL path
 */
exports.uploadToS3 = async (buffer, key, contentType) => {
  // Sanitize key to safe filename
  const safeKey = key.replace(/[^a-zA-Z0-9._-]/g, '_');
  const filePath = path.join(UPLOAD_DIR, safeKey);

  // Create subdirectory if needed
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  fs.writeFileSync(filePath, buffer);
  return `/uploads/${safeKey}`;
};

/**
 * Get a local file URL (no expiry since it's local)
 */
exports.getSignedUrl = (key, expiresIn = 3600) => {
  const safeKey = key.replace(/^\/uploads\//, '');
  return `/uploads/${safeKey}`;
};

/**
 * Delete a file from local disk
 */
exports.deleteFromS3 = async (key) => {
  try {
    const safeKey = key.replace(/^\/uploads\//, '');
    const filePath = path.join(UPLOAD_DIR, safeKey);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch (err) {
    console.error('File delete error:', err.message);
  }
};

/**
 * Generate a unique file key
 */
exports.generateKey = (userId, originalName) => {
  const ext = path.extname(originalName);
  const hash = crypto.randomBytes(8).toString('hex');
  return `documents/${userId}/${Date.now()}-${hash}${ext}`;
};
