const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Report = require('../models/Report');

router.post('/', protect, async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      sourceUrl,
      supportingImage
    } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ message: 'Please provide title, description and category' });
    }

    const report = new Report({
      userId: req.user._id,
      title,
      description,
      category,
      sourceUrl,
      supportingImage,
      status: 'pending'
    });

    await report.save();

    res.status(201).json({
      message: 'Report submitted successfully.',
      report: {
        id: report._id,
        title: report.title,
        category: report.category,
        status: report.status,
        createdAt: report.createdAt
      }
    });
  } catch (error) {
    console.error('Report submission error:', error);
    res.status(500).json({ message: 'Server error during report submission' });
  }
});

router.get('/', protect, async (req, res) => {
  try {
    const filter = req.query.mine === 'true' ? { userId: req.user._id } : {};
    const reports = await Report.find(filter)
      .sort({ createdAt: -1 })
      .limit(50);
    const reportIds = reports.map((report) => report._id);
    const votes = await require('../models/Vote').aggregate([
      { $match: { reportId: { $in: reportIds } } },
      { $group: { _id: '$reportId', upvotes: { $sum: { $cond: [{ $eq: ['$voteType', 'upvote'] }, 1, 0] } }, downvotes: { $sum: { $cond: [{ $eq: ['$voteType', 'downvote'] }, 1, 0] } } } }
    ]);
    const myVotes = await require('../models/Vote').find({
      reportId: { $in: reportIds }, userId: req.user._id
    });
    const voteMap = new Map(votes.map((vote) => [String(vote._id), vote]));
    const myVoteMap = new Map(myVotes.map((vote) => [String(vote.reportId), vote.voteType]));
    res.json(reports.map((report) => ({
      ...report.toJSON(),
      upvotes: voteMap.get(String(report._id))?.upvotes || 0,
      downvotes: voteMap.get(String(report._id))?.downvotes || 0,
      myVote: myVoteMap.get(String(report._id)) || null
    })));
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const report = await Report.findOne({ _id: req.params.id, userId: req.user._id });
    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }
    res.json(report);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.patch('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'reviewed', 'disputed', 'debunked'];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const report = await Report.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { status },
      { new: true }
    );

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    res.json({
      message: 'Report status updated.',
      report: {
        id: report._id,
        title: report.title,
        status: report.status
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
