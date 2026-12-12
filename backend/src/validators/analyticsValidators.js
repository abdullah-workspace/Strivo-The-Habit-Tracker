const { z } = require('zod');
const { isValidDateKey, toUtcDate } = require('../utils/calendarDate');

const dateKeySchema = z.string().refine(isValidDateKey, {
  message: 'Date must be a valid calendar date in YYYY-MM-DD format.'
});

const monthSchema = z.string().refine((value) => {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) {
    return false;
  }
  return isValidDateKey(`${value}-01`);
}, {
  message: 'Month must be a valid calendar month in YYYY-MM format.'
});

const weeklyQuerySchema = z.object({
  date: dateKeySchema.optional()
}).strict();

const monthlyQuerySchema = z.object({
  month: monthSchema.optional()
}).strict();

const rangeQuerySchema = z.object({
  from: dateKeySchema.optional(),
  to: dateKeySchema.optional()
}).strict().superRefine((query, context) => {
  if (Boolean(query.from) !== Boolean(query.to)) {
    context.addIssue({
      code: 'custom',
      path: [query.from ? 'to' : 'from'],
      message: 'Both from and to dates must be provided together.'
    });
    return;
  }
  if (!query.from || !query.to) {
    return;
  }
  if (query.from > query.to) {
    context.addIssue({
      code: 'custom',
      path: ['from'],
      message: 'The from date must not be after the to date.'
    });
    return;
  }

  const rangeLength = (toUtcDate(query.to) - toUtcDate(query.from)) / 86400000 + 1;
  if (rangeLength > 366) {
    context.addIssue({
      code: 'custom',
      path: ['to'],
      message: 'Analytics date ranges cannot exceed 366 days.'
    });
  }
});

const habitIdParamsSchema = z.object({
  habitId: z.string().regex(/^[a-f\d]{24}$/i, 'Habit ID must be a valid ObjectId.')
}).strict();

const emptyQuerySchema = z.object({}).strict();

module.exports = {
  emptyQuerySchema,
  habitIdParamsSchema,
  monthlyQuerySchema,
  rangeQuerySchema,
  weeklyQuerySchema
};
