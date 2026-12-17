const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Media = require('../models/Media');
const Report = require('../models/Report');
const Vote = require('../models/Vote');

/**
 * GET /api/dashboard/stats
 */
router.get('/stats', protect, async (req, res) => {
  try {
    const userId = req.user._id;

    const totalUploads = await Media.countDocuments({ userId });
    const registeredFingerprints = await Media.countDocuments({ userId, registrationStatus: 'registered' });
    const duplicateFiles = await Media.countDocuments({ userId, verificationStatus: 'duplicate' });
    const totalReports = await Report.countDocuments({ userId });
    const totalVotes = await Vote.countDocuments({ userId });

    const stats = {
      totalUploads,
      registeredFingerprints,
      duplicateFiles,
      totalReports,
      votes: totalVotes
    };

    res.json(stats);
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * GET /api/dashboard/activity
 */
router.get('/activity', protect, async (req, res) => {
  try {
    const userId = req.user._id;

    const recentUploads = await Media.find({ userId })
      .sort({ createdAt: -1 })
      .limit(5);

    const recentReports = await Report.find({ userId })
      .sort({ createdAt: -1 })
      .limit(5);

    const totalVotes = await Vote.countDocuments({ userId });

    res.json({
      recentUploads,
      recentReports,
      totalVotes,
      votes: totalVotes
    });
  } catch (error) {
    console.error('Dashboard activity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;