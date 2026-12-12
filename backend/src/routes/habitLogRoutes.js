const express = require('express');
const {
  deleteHabitCompletion,
  getCalendar,
  getHabitLogs,
  getHabitsForDate,
  putHabitCompletion
} = require('../controllers/habitLogController');
const authenticate = require('../middleware/authenticate');
const validateBody = require('../middleware/validateBody');
const validateRequestTarget = require('../middleware/validateRequestTarget');
const {
  calendarQuerySchema,
  completionBodySchema,
  dateParamsSchema,
  habitDateParamsSchema,
  historyQuerySchema
} = require('../validators/habitLogValidators');

const router = express.Router();
const validateParams = (schema) => validateRequestTarget('params', schema);
const validateQuery = (schema) => validateRequestTarget('query', schema, true);

router.use(authenticate);
router.get('/', validateQuery(historyQuerySchema), getHabitLogs);
router.get('/calendar', validateQuery(calendarQuerySchema), getCalendar);
router.get('/date/:date', validateParams(dateParamsSchema), getHabitsForDate);
router.put(
  '/:habitId/:date',
  validateParams(habitDateParamsSchema),
  validateBody(completionBodySchema),
  putHabitCompletion
);
router.delete('/:habitId/:date', validateParams(habitDateParamsSchema), deleteHabitCompletion);

module.exports = router;
