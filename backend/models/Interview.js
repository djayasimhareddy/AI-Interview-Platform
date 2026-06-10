const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User'
  },
  role: {
    type: String,
    required: true
  },
  jobDescription: {
    type: String,
    default: ''
  },
  resumeContext: {
    type: String,
    default: ''
  },
  questions: [{
    question: String,
    type: { type: String }, // e.g., 'technical', 'hr', 'coding'
  }],
  answers: [{
    questionIndex: Number,
    answer: String,
    feedback: String,
    score: Number
  }],
  finalFeedback: {
    strengths: [String],
    weaknesses: [String],
    improvements: [String],
    overallScore: Number,
    communication: Number,
    technical: Number,
    problemSolving: Number,
    confidence: Number,
    summary: String,
    recommendation: String
  },
  status: {
    type: String,
    enum: ['in-progress', 'completed'],
    default: 'in-progress'
  },
  transcript: [{
    role: { type: String, enum: ['user', 'ai', 'system'] },
    text: String,
    timestamp: { type: Date, default: Date.now }
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Interview', interviewSchema);
