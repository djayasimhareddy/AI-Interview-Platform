const mongoose = require('mongoose');

const challengeSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    required: true
  },
  category: {
    type: String,
    required: true
  },
  question: {
    type: String,
    required: true
  },
  externalLink: {
    type: String,
    required: true
  },
  starterCode: {
    type: String
  },
  functionName: {
    type: String
  },
  testCases: [{
    input: String,
    expectedOutput: String
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Challenge', challengeSchema);
