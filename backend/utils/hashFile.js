const crypto = require('crypto');
const fs = require('fs');

/**
 * Compute the SHA-256 fingerprint of a file buffer.
 */
const hashFile = (buffer) => {
  return crypto.createHash('sha256').update(buffer).digest('hex');
};

/**
 * Compute the SHA-256 fingerprint from a Buffer (async wrapper for consistency).
 */
const hashFileFromBuffer = async (buffer) => {
  return crypto.createHash('sha256').update(buffer).digest('hex');
};

/**
 * Compute the SHA-256 fingerprint of a file on disk.
 */
const hashFileFromDisk = (filePath) => {
  return new Promise((resolve, reject) => {
    const stream = fs.createReadStream(filePath);
    const hash = crypto.createHash('sha256');
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('end', () => resolve(hash.digest('hex')));
    stream.on('error', reject);
  });
};

module.exports = { hashFile, hashFileFromBuffer, hashFileFromDisk };
