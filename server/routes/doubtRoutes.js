const express = require('express');
const { body } = require('express-validator');
const doubtController = require('../controllers/doubtController');
const { protect, restrictTo } = require('../middleware');

const router = express.Router();

// All doubt routes require authentication
router.use(protect);

// Get subjects list (both roles)
router.get('/subjects', doubtController.getSubjects);

// Create doubt - student only
router.post(
  '/',
  restrictTo('student'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('subject').isIn(['DSA', 'DBMS', 'OS', 'CN', 'OOPS']).withMessage('Valid subject is required'),
  ],
  doubtController.createDoubt
);

// Get all doubts (filtered by role: student = all, teacher = by subject)
router.get('/', doubtController.getDoubts);

// Get single doubt
router.get('/:id', doubtController.getDoubtById);

// Add comment
router.post(
  '/:id/comments',
  [body('text').trim().notEmpty().withMessage('Comment text is required')],
  doubtController.addComment
);

// Mark as resolved
router.patch('/:id/resolve', doubtController.markResolved);

module.exports = router;
