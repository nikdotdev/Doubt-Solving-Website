const { validationResult } = require('express-validator');
const { Doubt, User } = require('../models');

// Allowed subjects
const SUBJECTS = ['DSA', 'DBMS', 'OS', 'CN', 'OOPS'];

/**
 * Create a new doubt (student only)
 */
exports.createDoubt = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { title, description, subject } = req.body;
    const doubt = await Doubt.create({
      title,
      description,
      subject,
      createdBy: req.user.id,
    });

    await doubt.populate('createdBy', 'name email role');
    res.status(201).json({ success: true, doubt });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to create doubt.' });
  }
};

/**
 * Get all doubts - students see all, teachers see only their subjects
 */
exports.getDoubts = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'teacher') {
      query.subject = { $in: req.user.subjects || [] };
    }

    const doubts = await Doubt.find(query)
      .populate('createdBy', 'name email role')
      .populate('resolvedBy', 'name role')
      .sort({ createdAt: -1 });

    res.json({ success: true, doubts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to fetch doubts.' });
  }
};

/**
 * Get single doubt by ID
 */
exports.getDoubtById = async (req, res) => {
  try {
    const doubt = await Doubt.findById(req.params.id)
      .populate('createdBy', 'name email role')
      .populate('resolvedBy', 'name role')
      .populate('comments.commentedBy', 'name email role');

    if (!doubt) {
      return res.status(404).json({ success: false, message: 'Doubt not found.' });
    }

    // Teacher can only view doubts of their subjects
    if (req.user.role === 'teacher' && !req.user.subjects?.includes(doubt.subject)) {
      return res.status(403).json({ success: false, message: 'You can only view doubts of your assigned subjects.' });
    }

    res.json({ success: true, doubt });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to fetch doubt.' });
  }
};

/**
 * Add comment to doubt
 */
exports.addComment = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const doubt = await Doubt.findById(req.params.id);
    if (!doubt) {
      return res.status(404).json({ success: false, message: 'Doubt not found.' });
    }

    if (req.user.role === 'teacher' && !req.user.subjects?.includes(doubt.subject)) {
      return res.status(403).json({ success: false, message: 'You can only comment on doubts of your assigned subjects.' });
    }

    const { text, isOfficialAnswer } = req.body;
    const canMarkOfficial = req.user.role === 'teacher' && req.user.subjects?.includes(doubt.subject);

    const newComment = {
      text,
      commentedBy: req.user.id,
      role: req.user.role,
      isOfficialAnswer: canMarkOfficial && isOfficialAnswer === true,
    };

    doubt.comments.push(newComment);
    await doubt.save();
    await doubt.populate('comments.commentedBy', 'name email role');

    const addedComment = doubt.comments[doubt.comments.length - 1];
    res.status(201).json({ success: true, comment: addedComment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to add comment.' });
  }
};

/**
 * Mark doubt as resolved
 * Student can resolve their own doubt; teacher can resolve doubts of their subject
 */
exports.markResolved = async (req, res) => {
  try {
    const doubt = await Doubt.findById(req.params.id);
    if (!doubt) {
      return res.status(404).json({ success: false, message: 'Doubt not found.' });
    }

    const isOwner = doubt.createdBy.toString() === req.user.id;
    const isTeacherForSubject = req.user.role === 'teacher' && req.user.subjects?.includes(doubt.subject);

    if (!isOwner && !isTeacherForSubject) {
      return res.status(403).json({ success: false, message: 'You can only resolve your own doubt or doubts of your subject.' });
    }

    doubt.resolved = true;
    doubt.resolvedBy = req.user.id;
    await doubt.save();
    await doubt.populate('resolvedBy', 'name role');

    res.json({ success: true, doubt });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to mark as resolved.' });
  }
};

/**
 * Get list of subjects (for dropdowns)
 */
exports.getSubjects = (req, res) => {
  res.json({ success: true, subjects: SUBJECTS });
};
