const mongoose = require('mongoose');

const MediaSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  originalFilename: {
    type: String,
    required: [true, 'Original filename is required']
  },
  fileType: {
    type: String,
    required: [true, 'File type is required'],
    enum: ['image', 'video', 'document']
  },
  mimeType: {
    type: String,
    required: [true, 'MIME type is required']
  },
  fileSize: {
    type: Number,
    required: [true, 'File size is required']
  },
  sha256Hash: {
    type: String,
    required: [true, 'SHA-256 hash is required'],
    length: 64
  },
  storagePath: {
    type: String
  },
  verificationStatus: {
    type: String,
    enum: ['unique', 'duplicate'],
    default: 'unique'
  },
  registrationStatus: {
    type: String,
    enum: ['registered', 'not_registered'],
    default: 'not_registered'
  },
  registrationReference: {
    type: String
  },
  duplicateOf: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Media'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

MediaSchema.index({ sha256Hash: 1 });
MediaSchema.index({ userId: 1, createdAt: -1 });

const Media = mongoose.model('Media', MediaSchema);

module.exports = Media;
