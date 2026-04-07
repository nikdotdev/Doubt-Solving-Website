const express = require('express');
const authRoutes = require('./authRoutes');
const doubtRoutes = require('./doubtRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/doubts', doubtRoutes);

module.exports = router;
