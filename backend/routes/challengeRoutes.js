const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { getChallenges, getChallengeById, toggleStatus, toggleFavorite } = require('../controllers/challengeController');

router.get('/', protect, getChallenges);
router.get('/:id', protect, getChallengeById);
router.post('/:id/toggle-status', protect, toggleStatus);
router.post('/:id/toggle-favorite', protect, toggleFavorite);

module.exports = router;
