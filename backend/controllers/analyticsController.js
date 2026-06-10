const Interview = require('../models/Interview');
const Resume = require('../models/Resume');
const Challenge = require('../models/Challenge');
const ChallengeProgress = require('../models/ChallengeProgress');

// @desc    Get user analytics data
// @route   GET /api/analytics
// @access  Private
const getAnalytics = async (req, res) => {
  try {
    const userId = req.user._id;

    // Fetch real data from DB
    const [interviews, resumes, challengeProgress, totalChallengesCount] = await Promise.all([
      Interview.find({ userId }),
      Resume.find({ userId }).sort({ createdAt: -1 }),
      ChallengeProgress.find({ user: userId }),
      Challenge.countDocuments()
    ]);

    const latestResume = resumes.length > 0 ? resumes[0] : null;

    const completedInterviews = interviews.filter(i => i.status === 'completed');
    const totalInterviewsCount = completedInterviews.length;
    
    let averageScore = 0;
    let bestScore = 0;
    if (totalInterviewsCount > 0) {
      const sum = completedInterviews.reduce((acc, curr) => acc + (curr.finalFeedback?.overallScore || 0), 0);
      averageScore = Math.round(sum / totalInterviewsCount);
      bestScore = Math.max(...completedInterviews.map(i => i.finalFeedback?.overallScore || 0));
    }

    // Challenge stats
    const completedChallenges = challengeProgress.filter(p => p.status === 'completed').length;
    const inProgressChallenges = challengeProgress.filter(p => p.status === 'in-progress').length;
    const todoChallenges = Math.max(0, totalChallengesCount - completedChallenges - inProgressChallenges);

    // Weekly progress (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const weeklyInterviews = interviews.filter(i => i.createdAt >= sevenDaysAgo && i.status === 'completed').length;
    const weeklyChallenges = challengeProgress.filter(p => p.updatedAt >= sevenDaysAgo && p.status === 'completed').length;
    
    // Goals (can be moved to user settings later)
    const INTERVIEW_GOAL = 5;
    const CHALLENGE_GOAL = 3;

    const weeklyProgress = {
      interviewPractice: Math.min(100, Math.round((weeklyInterviews / INTERVIEW_GOAL) * 100)),
      codingChallenges: Math.min(100, Math.round((weeklyChallenges / CHALLENGE_GOAL) * 100)),
      resumeOptimization: latestResume ? latestResume.atsScore : 0
    };

    const data = {
      overview: {
        totalInterviews: totalInterviewsCount,
        averageScore,
        bestScore,
        challengesSolved: completedChallenges, 
        resumeScore: latestResume ? latestResume.atsScore : 0
      },
      weeklyProgress,
      scoreTrend: completedInterviews.length > 0 
        ? completedInterviews.slice(-6).map((i, index) => ({ 
            name: `Session ${index + 1}`, 
            score: i.finalFeedback?.overallScore || 0 
          }))
        : [ { name: 'No Data', score: 0 } ],
      skillPerformance: [
        { subject: 'Communication', A: completedInterviews.length > 0 ? (completedInterviews.reduce((a, c) => a + (c.finalFeedback?.communication || 0), 0) / completedInterviews.length) * 10 : 0, fullMark: 100 },
        { subject: 'Technical', A: completedInterviews.length > 0 ? (completedInterviews.reduce((a, c) => a + (c.finalFeedback?.technical || 0), 0) / completedInterviews.length) * 10 : 0, fullMark: 100 },
        { subject: 'Problem Solving', A: completedInterviews.length > 0 ? (completedInterviews.reduce((a, c) => a + (c.finalFeedback?.problemSolving || 0), 0) / completedInterviews.length) * 10 : 0, fullMark: 100 },
        { subject: 'Confidence', A: completedInterviews.length > 0 ? (completedInterviews.reduce((a, c) => a + (c.finalFeedback?.confidence || 0), 0) / completedInterviews.length) * 10 : 0, fullMark: 100 },
      ],
      challengeSuccess: [
        { name: 'Completed', value: completedChallenges },
        { name: 'In Progress', value: inProgressChallenges },
        { name: 'Remaining', value: todoChallenges }
      ],
      recentActivity: completedInterviews.slice(-3).map(i => ({
        id: i._id,
        role: i.role,
        score: i.finalFeedback?.overallScore,
        date: i.createdAt
      }))
    };

    res.status(200).json(data);
  } catch (error) {
    console.error("Analytics error:", error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getAnalytics
};
