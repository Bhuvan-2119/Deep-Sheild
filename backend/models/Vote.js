const mongoose = require('mongoose');

const VoteSchema = new mongoose.Schema({
  reportId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Report',
    required: [true, 'Report ID is required']
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  voteType: {
    type: String,
    required: [true, 'Vote type is required'],
    enum: ['upvote', 'downvote']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

VoteSchema.index({ reportId: 1, userId: 1 }, { unique: true });

const Vote = mongoose.model('Vote', VoteSchema);

module.exports = Vote;
