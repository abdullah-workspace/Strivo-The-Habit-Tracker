const express = require('express');
const {
  listAchievementDefinitions,
  listUserAchievements
} = require('../controllers/achievementController');
const authenticate = require('../middleware/authenticate');

const router = express.Router();

router.use(authenticate);
router.get('/', listAchievementDefinitions);
router.get('/me', listUserAchievements);

module.exports = router;
