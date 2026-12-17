const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

/**
 * Generate a JWT token for a user.
 */
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET || 'default_secret_for_deepshield', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

/**
 * Verify a JWT token.
 */
const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET || 'default_secret_for_deepshield');
};

module.exports = { generateToken, verifyToken };