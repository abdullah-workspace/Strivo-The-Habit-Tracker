const express = require('express');
const {
  getCategoryProgress,
  getDashboardSummary,
  getHabitProgress,
  getMonthlyProgress,
  getWeeklyProgress
} = require('../controllers/analyticsController');
const authenticate = require('../middleware/authenticate');
const validateRequestTarget = require('../middleware/validateRequestTarget');
const {
  emptyQuerySchema,
  habitIdParamsSchema,
  monthlyQuerySchema,
  rangeQuerySchema,
  weeklyQuerySchema
} = require('../validators/analyticsValidators');

const router = express.Router();
const validateParams = (schema) => validateRequestTarget('params', schema);
const validateQuery = (schema) => validateRequestTarget('query', schema, true);

router.use(authenticate);
router.get('/dashboard', validateQuery(emptyQuerySchema), getDashboardSummary);
router.get('/weekly', validateQuery(weeklyQuerySchema), getWeeklyProgress);
router.get('/monthly', validateQuery(monthlyQuerySchema), getMonthlyProgress);
router.get('/categories', validateQuery(rangeQuerySchema), getCategoryProgress);
router.get(
  '/habits/:habitId',
  validateParams(habitIdParamsSchema),
  validateQuery(rangeQuerySchema),
  getHabitProgress
);

module.exports = router;
