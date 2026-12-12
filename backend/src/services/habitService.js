const Habit = require('../models/Habit');
const HabitLog = require('../models/HabitLog');
const ApiError = require('../middleware/ApiError');
const { createHabitSchema } = require('../validators/habitValidators');
const { toDateKey, toUtcDate } = require('../utils/calendarDate');

function throwValidationError(error) {
  const details = error.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message
  }));
  throw new ApiError(400, 'VALIDATION_ERROR', 'Request validation failed.', details);
}

function toHabitDefinition(habit) {
  return {
    name: habit.name,
    description: habit.description,
    category: habit.category,
    frequency: habit.frequency,
    scheduledDays: habit.scheduledDays,
    target: habit.target,
    targetUnit: habit.targetUnit,
    startDate: toDateKey(habit.startDate)
  };
}

async function findOwnedHabit(userId, habitId) {
  const habit = await Habit.findOne({ _id: habitId, userId });
  if (!habit) {
    throw new ApiError(404, 'HABIT_NOT_FOUND', 'Habit not found.');
  }
  return habit;
}

async function listHabits(userId, filters) {
  const query = { userId };
  if (filters.status) {
    query.status = filters.status;
  }
  if (filters.category) {
    query.category = filters.category;
  }
  return Habit.find(query).sort({ createdAt: -1, _id: -1 });
}

async function createHabit(userId, definition) {
  const parsed = createHabitSchema.safeParse(definition);
  if (!parsed.success) {
    throwValidationError(parsed.error);
  }
  return Habit.create({
    ...parsed.data,
    startDate: toUtcDate(parsed.data.startDate),
    userId
  });
}

async function getHabit(userId, habitId) {
  return findOwnedHabit(userId, habitId);
}

async function updateHabit(userId, habitId, changes) {
  const habit = await findOwnedHabit(userId, habitId);
  const parsed = createHabitSchema.safeParse({
    ...toHabitDefinition(habit),
    ...changes
  });
  if (!parsed.success) {
    throwValidationError(parsed.error);
  }

  Object.assign(habit, parsed.data);
  habit.startDate = toUtcDate(parsed.data.startDate);
  await habit.save();
  return habit;
}

async function updateHabitStatus(userId, habitId, status) {
  const habit = await findOwnedHabit(userId, habitId);
  habit.status = status;
  await habit.save();
  return habit;
}

async function deleteHabit(userId, habitId) {
  const habit = await Habit.findOneAndDelete({ _id: habitId, userId });
  if (!habit) {
    throw new ApiError(404, 'HABIT_NOT_FOUND', 'Habit not found.');
  }
  await HabitLog.deleteMany({ userId, habitId: habit._id });
}

module.exports = {
  createHabit,
  deleteHabit,
  findOwnedHabit,
  getHabit,
  listHabits,
  toHabitDefinition,
  updateHabit,
  updateHabitStatus
};
