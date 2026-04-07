const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const { User } = require('../models');
const { validateEmailDomain, ALLOWED_EMAIL_DOMAIN } = require('../middleware');

// Generate JWT token (use JWT_SECRET from .env; fallback for local dev only)
const generateToken = (id) => {
  const secret = process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' ? null : 'dev-secret-change-in-production');
  if (!secret) {
    throw new Error('Server misconfiguration: JWT_SECRET is not set. Add it to server/.env');
  }
  return jwt.sign({ id }, secret, { expiresIn: '7d' });
};

/**
 * Register new user (student or teacher)
 * Email must be @walchandsangli.ac.in
 */
exports.register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { name, email, password, role, subjects } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    if (!validateEmailDomain(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: `Only college email (@${ALLOWED_EMAIL_DOMAIN}) is allowed for registration.`,
      });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered.' });
    }

    // Teachers must have at least one subject
    if (role === 'teacher') {
      if (!subjects || !Array.isArray(subjects) || subjects.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Teacher must be assigned at least one subject.',
        });
      }
    }

    const user = await User.create({
      name,
      email: normalizedEmail,
      password,
      role,
      subjects: role === 'teacher' ? subjects : undefined,
    });

    const token = generateToken(user._id);
    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        subjects: user.subjects,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: error.message || 'Registration failed.' });
  }
};

/**
 * Login - college email only
 */
exports.login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    if (!validateEmailDomain(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: `Only college email (@${ALLOWED_EMAIL_DOMAIN}) is allowed.`,
      });
    }

    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    let isMatch = false;
    try {
      isMatch = await user.comparePassword(password);
    } catch (compareErr) {
      console.error('Login password compare error:', compareErr);
      return res.status(500).json({ success: false, message: 'Login error. If you just registered, try again or re-register.' });
    }
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = generateToken(user._id);
    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        subjects: user.subjects,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Login failed.' });
  }
};

/**
 * Get current user profile (protected)
 */
exports.getMe = async (req, res) => {
  try {
    const user = req.user.toObject ? req.user.toObject() : req.user;
    res.json({ success: true, user: { ...user, id: user._id || user.id } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};
