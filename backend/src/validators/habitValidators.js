const { z } = require('zod');
const { isValidDateKey } = require('../utils/calendarDate');

const categories = [
  'Health',
  'Fitness',
  'Learning',
  'Productivity',
  'Personal Development',
  'Mindfulness',
  'Lifestyle',
  'Other'
];

const dateKeySchema = z.string().refine(isValidDateKey, {
  message: 'Date must be a valid calendar date in YYYY-MM-DD format.'
});

const scheduledDaysSchema = z
  .array(z.number().int().min(0).max(6))
  .max(7)
  .refine((days) => new Set(days).size === days.length, {
    message: 'Scheduled days must not contain duplicates.'
  });

const habitFieldsSchema = z.object({
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().max(500).optional(),
  category: z.enum(categories),
  frequency: z.enum(['daily', 'weekly', 'selectedDays']),
  scheduledDays: scheduledDaysSchema,
  target: z.number().finite().min(0).optional(),
  targetUnit: z.string().trim().max(40).optional(),
  startDate: dateKeySchema
});

function addScheduleIssues(habit, context) {
  if (habit.frequency === 'daily' && habit.scheduledDays.length > 0) {
    context.addIssue({
      code: 'custom',
      path: ['scheduledDays'],
      message: 'Daily habits do not use scheduled days.'
    });
  }
  if (
    (habit.frequency === 'weekly' || habit.frequency === 'selectedDays') &&
    habit.scheduledDays.length === 0
  ) {
    context.addIssue({
      code: 'custom',
      path: ['scheduledDays'],
      message: 'At least one weekday is required for this frequency.'
    });
  }
}

const createHabitSchema = habitFieldsSchema
  .extend({ scheduledDays: scheduledDaysSchema.default([]) })
  .strict()
  .superRefine(addScheduleIssues);

const updateHabitSchema = habitFieldsSchema
  .partial()
  .strict()
  .refine((habit) => Object.keys(habit).length > 0, {
    message: 'At least one habit field must be provided.'
  });

const habitIdParamsSchema = z.object({
  habitId: z.string().regex(/^[a-f\d]{24}$/i, 'Habit ID must be a valid ObjectId.')
}).strict();

const statusBodySchema = z.object({
  status: z.enum(['active', 'paused', 'archived'])
}).strict();

const habitListQuerySchema = z.object({
  status: z.enum(['active', 'paused', 'archived']).optional(),
  category: z.enum(categories).optional()
}).strict();

module.exports = {
  categories,
  createHabitSchema,
  habitFieldsSchema,
  habitIdParamsSchema,
  habitListQuerySchema,
  statusBodySchema,
  updateHabitSchema
};
