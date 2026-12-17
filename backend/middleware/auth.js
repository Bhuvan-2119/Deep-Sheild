const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Verify JWT token from Authorization header and load the user.
 */
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default_secret_for_deepshield');

      // Load user from DB
      const user = await User.findById(decoded.userId);
      if (!user) {
        return res.status(401).json({ message: 'User not found' });
      }
      req.user = user;
      next();
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({ message: 'Token expired' });
      }
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

/**
 * Ownership check for media and report resources.
 * Usage: checkOwnership(Media, req, res, next)
 */
const checkOwnership = (resourceModel, req, res, next) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({ message: 'Missing resource id' });
  }

  resourceModel.findById(id)
    .then((resource) => {
      if (!resource) {
        return res.status(404).json({ message: 'Resource not found' });
      }
      if (String(resource.userId) !== String(req.user._id)) {
        return res.status(403).json({ message: 'Not authorized to access this resource' });
      }
      req.resource = resource;
      next();
    })
    .catch((err) => {
      res.status(500).json({ message: 'Server error' });
    });
};

module.exports = { protect, checkOwnership };
