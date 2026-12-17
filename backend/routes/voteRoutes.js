const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Vote = require('../models/Vote');
const Report = require('../models/Report');

/**
 * POST /api/votes
 * Vote on a report (upvote/downvote)
 */
router.post('/', protect, async (req, res) => {
  try {
    const { reportId, voteType } = req.body;

    if (!reportId || !voteType || !['upvote', 'downvote'].includes(voteType)) {
      return res.status(400).json({ message: 'Please provide valid reportId and voteType' });
    }

    const reportExists = await Report.findById(reportId);
    if (!reportExists) {
      return res.status(404).json({ message: 'Report not found' });
    }

    // Check if user already voted
    const existingVote = await Vote.findOne({ reportId, userId: req.user._id });

    if (existingVote) {
      if (existingVote.voteType === voteType) {
        // Remove vote (toggle off)
        await Vote.deleteOne({ _id: existingVote._id });
        return res.json({
          message: 'Vote removed.',
          voteType: null
        });
      } else {
        // Change vote
        existingVote.voteType = voteType;
        await existingVote.save();
        return res.json({
          message: 'Vote updated.',
          voteType
        });
      }
    }

    const vote = new Vote({ reportId, userId: req.user._id, voteType });
    await vote.save();

    res.status(201).json({
      message: 'Vote recorded successfully.',
      voteType
    });
  } catch (error) {
    console.error('Vote error:', error);
    res.status(500).json({ message: 'Server error during voting' });
  }
});

/**
 * GET /api/votes/report/:reportId
 * Get vote counts for a report
 */
router.get('/report/:reportId', async (req, res) => {
  try {
    const { reportId } = req.params;

    const upvotes = await Vote.countDocuments({ reportId, voteType: 'upvote' });
    const downvotes = await Vote.countDocuments({ reportId, voteType: 'downvote' });

    res.json({
      reportId,
      upvotes,
      downvotes
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * GET /api/votes/my-vote/:reportId
 * Get user's vote on a specific report
 */
router.get('/my-vote/:reportId', protect, async (req, res) => {
  try {
    const { reportId } = req.params;
    const vote = await Vote.findOne({ reportId, userId: req.user._id });

    res.json({
      reportId,
      voteType: vote ? vote.voteType : null
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;