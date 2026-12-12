const express = require('express');
const { getProfile, updateProfile } = require('../controllers/userController');
const authenticate = require('../middleware/authenticate');
const validateBody = require('../middleware/validateBody');
const { updateProfileSchema } = require('../validators/authValidators');

const router = express.Router();

router.get('/me', authenticate, getProfile);
router.patch('/me', authenticate, validateBody(updateProfileSchema), updateProfile);

module.exports = router;
