const {
  createHabit,
  deleteHabit,
  getHabit,
  listHabits,
  updateHabit,
  updateHabitStatus
} = require('../services/habitService');

async function getHabits(req, res, next) {
  try {
    const habits = await listHabits(req.userId, req.validatedQuery);
    return res.status(200).json({ habits });
  } catch (error) {
    return next(error);
  }
}

async function postHabit(req, res, next) {
  try {
    const habit = await createHabit(req.userId, req.body);
    return res.status(201).json({ habit });
  } catch (error) {
    return next(error);
  }
}

async function getHabitById(req, res, next) {
  try {
    const habit = await getHabit(req.userId, req.params.habitId);
    return res.status(200).json({ habit });
  } catch (error) {
    return next(error);
  }
}

async function patchHabit(req, res, next) {
  try {
    const habit = await updateHabit(req.userId, req.params.habitId, req.body);
    return res.status(200).json({ habit });
  } catch (error) {
    return next(error);
  }
}

async function patchHabitStatus(req, res, next) {
  try {
    const habit = await updateHabitStatus(req.userId, req.params.habitId, req.body.status);
    return res.status(200).json({ habit });
  } catch (error) {
    return next(error);
  }
}

async function removeHabit(req, res, next) {
  try {
    await deleteHabit(req.userId, req.params.habitId);
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getHabitById,
  getHabits,
  patchHabit,
  patchHabitStatus,
  postHabit,
  removeHabit
};
