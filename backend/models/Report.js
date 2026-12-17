const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'suspected_manipulated_image',
      'suspected_manipulated_video',
      'fake_news',
      'misleading_information',
      'other'
    ]
  },
  sourceUrl: {
    type: String,
    trim: true
  },
  supportingImage: {
    type: String
  },
  status: {
    type: String,
    enum: ['pending', 'reviewed', 'disputed', 'debunked'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

ReportSchema.index({ userId: 1, createdAt: -1 });
ReportSchema.index({ status: 1 });
ReportSchema.index({ category: 1 });

const Report = mongoose.model('Report', ReportSchema);

module.exports = Report;
