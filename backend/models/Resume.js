const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User'
  },
  fileName: String,
  atsScore: Number,
  strengths: [String],
  weaknesses: [String],
  missingSkills: [String],
  improvements: [String],
  parsedTextLength: Number,
  parsedText: String
}, {
  timestamps: true
});

module.exports = mongoose.model('Resume', resumeSchema);
