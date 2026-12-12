const express = require('express');
const { login, logout, me, register } = require('../controllers/authController');
const authenticate = require('../middleware/authenticate');
const validateBody = require('../middleware/validateBody');
const {
  emptyBodySchema,
  loginSchema,
  registerSchema
} = require('../validators/authValidators');

const router = express.Router();

router.post('/register', validateBody(registerSchema), register);
router.post('/login', validateBody(loginSchema), login);
router.post('/logout', authenticate, validateBody(emptyBodySchema), logout);
router.get('/me', authenticate, me);

module.exports = router;
