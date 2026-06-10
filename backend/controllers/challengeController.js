const Challenge = require('../models/Challenge');
const ChallengeProgress = require('../models/ChallengeProgress');

// @desc    Get all challenges with user progress
// @route   GET /api/challenges
// @access  Private
const getChallenges = async (req, res) => {
  try {
    const challenges = await Challenge.find({}).lean();
    
    // Get user progress for these challenges
    const progress = await ChallengeProgress.find({ user: req.user._id });
    
    // Merge progress into challenges
    const challengesWithProgress = challenges.map(challenge => {
      const userProg = progress.find(p => p.challenge.toString() === challenge._id.toString());
      return {
        ...challenge,
        status: userProg ? userProg.status : 'todo',
        isFavorite: userProg ? userProg.isFavorite : false
      };
    });

    res.status(200).json(challengesWithProgress);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get challenge by ID with user progress
// @route   GET /api/challenges/:id
// @access  Private
const getChallengeById = async (req, res) => {
  try {
    const challenge = await Challenge.findById(req.params.id).lean();
    if (!challenge) {
      return res.status(404).json({ message: 'Challenge not found' });
    }

    const progress = await ChallengeProgress.findOne({ 
      user: req.user._id, 
      challenge: req.params.id 
    });

    res.status(200).json({
      ...challenge,
      status: progress ? progress.status : 'todo',
      isFavorite: progress ? progress.isFavorite : false
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Toggle challenge status (todo -> completed)
// @route   POST /api/challenges/:id/toggle-status
// @access  Private
const toggleStatus = async (req, res) => {
  try {
    let progress = await ChallengeProgress.findOne({
      user: req.user._id,
      challenge: req.params.id
    });

    if (!progress) {
      progress = new ChallengeProgress({
        user: req.user._id,
        challenge: req.params.id,
        status: 'completed'
      });
    } else {
      progress.status = progress.status === 'completed' ? 'todo' : 'completed';
    }

    await progress.save();
    res.status(200).json(progress);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Toggle favorite status
// @route   POST /api/challenges/:id/toggle-favorite
// @access  Private
const toggleFavorite = async (req, res) => {
  try {
    let progress = await ChallengeProgress.findOne({
      user: req.user._id,
      challenge: req.params.id
    });

    if (!progress) {
      progress = new ChallengeProgress({
        user: req.user._id,
        challenge: req.params.id,
        isFavorite: true
      });
    } else {
      progress.isFavorite = !progress.isFavorite;
    }

    await progress.save();
    res.status(200).json(progress);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getChallenges,
  getChallengeById,
  toggleStatus,
  toggleFavorite
};
