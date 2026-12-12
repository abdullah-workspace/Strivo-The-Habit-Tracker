const express = require('express');
const {
  getHabitById,
  getHabits,
  patchHabit,
  patchHabitStatus,
  postHabit,
  removeHabit
} = require('../controllers/habitController');
const authenticate = require('../middleware/authenticate');
const validateBody = require('../middleware/validateBody');
const validateRequestTarget = require('../middleware/validateRequestTarget');
const {
  createHabitSchema,
  habitIdParamsSchema,
  habitListQuerySchema,
  statusBodySchema,
  updateHabitSchema
} = require('../validators/habitValidators');

const router = express.Router();
const validateParams = (schema) => validateRequestTarget('params', schema);
const validateQuery = (schema) => validateRequestTarget('query', schema, true);

router.use(authenticate);
router.get('/', validateQuery(habitListQuerySchema), getHabits);
router.post('/', validateBody(createHabitSchema), postHabit);
router.get('/:habitId', validateParams(habitIdParamsSchema), getHabitById);
router.patch(
  '/:habitId/status',
  validateParams(habitIdParamsSchema),
  validateBody(statusBodySchema),
  patchHabitStatus
);
router.patch('/:habitId', validateParams(habitIdParamsSchema), validateBody(updateHabitSchema), patchHabit);
router.delete('/:habitId', validateParams(habitIdParamsSchema), removeHabit);

module.exports = router;
