const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { startInterview, submitAnswer, getResults, getInterview } = require('../controllers/interviewController');

router.post('/start', protect, startInterview);
router.post('/:interviewId/answer', protect, submitAnswer);
router.post('/:interviewId/result', protect, getResults);
router.get('/:interviewId', protect, getInterview);

module.exports = router;
