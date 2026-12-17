const express = require('express');
const router = express.Router();
const { upload } = require('../middleware/upload');
const hashFile = require('../utils/hashFile');
const { protect, checkOwnership } = require('../middleware/auth');
const Media = require('../models/Media');
const fs = require('fs');

const getFileType = (mime) => {
  const types = {
    'image/jpeg': 'image',
    'image/png': 'image',
    'image/webp': 'image',
    'application/pdf': 'document',
    'video/mp4': 'video'
  };
  return types[mime] || 'unknown';
};

/**
 * POST /api/media/upload
 * Upload a file and generate SHA-256 fingerprint
 */
router.post('/upload', protect, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const { originalname: originalFilename, mimetype, size, path: filePath } = req.file;
    const userId = req.user._id;

    // Read file buffer for hashing
    const fileBuffer = fs.readFileSync(filePath);
    const sha256Hash = hashFile.hashFile(fileBuffer);

    // Check for existing duplicate fingerprint
    const existingMedia = await Media.findOne({ sha256Hash });

    if (existingMedia) {
      // The duplicate's temporary copy is not needed, but keep a database
      // record of the verification attempt so history and dashboard stats are
      // truthful.
      fs.unlinkSync(filePath);
      const duplicate = await Media.create({
        userId,
        originalFilename,
        fileType: getFileType(mimetype),
        mimeType: mimetype,
        fileSize: size,
        sha256Hash,
        verificationStatus: 'duplicate',
        duplicateOf: existingMedia._id
      });

      // Duplicate detected
      return res.status(200).json({
        result: 'duplicate',
        message: 'This file is an exact duplicate of a previously registered file.',
        media: { id: duplicate._id, originalFilename, sha256Hash, uploadedAt: duplicate.createdAt }
      });
    }

    // Store new media
    const media = new Media({
      userId,
      originalFilename,
      fileType: getFileType(mimetype),
      mimeType: mimetype,
      fileSize: size,
      sha256Hash,
      storagePath: filePath
    });

    await media.save();

    res.status(201).json({
      result: 'first_time',
      message: 'File registered successfully as a new entry.',
      media: {
        id: media._id,
        originalFilename: media.originalFilename,
        fileType: media.fileType,
        sha256Hash: media.sha256Hash,
        uploadedAt: media.createdAt,
        verificationStatus: media.verificationStatus
      }
    });
  } catch (error) {
    console.error('Media upload error:', error);
    // Clean up uploaded file on error
    if (req.file && req.file.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ message: 'Server error during upload' });
  }
});

/**
 * GET /api/media
 */
router.get('/', protect, async (req, res) => {
  try {
    const media = await Media.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(media);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * GET /api/media/:id
 */
router.get('/:id', protect, (req, res, next) => checkOwnership(Media, req, res, next), async (req, res) => {
  try {
    res.json(req.resource);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * POST /api/media/verify
 * Verify a file against registered fingerprint
 */
router.post('/verify', protect, upload.single('file'), async (req, res) => {
  try {
    let sha256Hash;
    if (req.file) {
      sha256Hash = await hashFile.hashFileFromDisk(req.file.path);
    } else if (typeof req.body.file === 'string') {
      const base64 = req.body.file.replace(/^data:[^;]+;base64,/, '');
      sha256Hash = hashFile.hashFile(Buffer.from(base64, 'base64'));
    } else {
      return res.status(400).json({ message: 'Select a file to verify.' });
    }

    // Check if this fingerprint exists
    const existingMedia = await Media.findOne({ sha256Hash });

    if (!existingMedia) {
      return res.status(200).json({
        result: 'new',
        message: 'This fingerprint does not match any registered file.'
      });
    }

    return res.status(200).json({
      result: 'match',
      message: 'This file matches a previously registered fingerprint.',
      media: {
        id: existingMedia._id,
        originalFilename: existingMedia.originalFilename,
        fileType: existingMedia.fileType,
        uploadedAt: existingMedia.createdAt
      }
    });
  } catch (error) {
    console.error('Verification error:', error);
    res.status(500).json({ message: 'Server error during verification' });
  } finally {
    if (req.file?.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
  }
});

/**
 * POST /api/media/:id/register
 * Register a media record for a user
 */
router.post('/:id/register', protect, (req, res, next) => checkOwnership(Media, req, res, next), async (req, res) => {
  try {
    const media = req.resource;
    if (media.verificationStatus === 'duplicate') {
      return res.status(400).json({ message: 'Duplicate verification records cannot be registered.' });
    }
    media.registrationStatus = 'registered';
    media.registrationReference = `ref_${Date.now()}`;
    await media.save();

    res.json({
      message: 'Media registered successfully.',
      registrationReference: media.registrationReference,
      registeredAt: media.createdAt
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
