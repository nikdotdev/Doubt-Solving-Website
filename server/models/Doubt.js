const mongoose = require('mongoose');
const commentSchema = require('./Comment');

const doubtSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Doubt title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Doubt description is required'],
      trim: true,
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      enum: ['DSA', 'DBMS', 'OS', 'CN', 'OOPS'],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    resolved: {
      type: Boolean,
      default: false,
    },
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    comments: [commentSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Doubt', doubtSchema);
