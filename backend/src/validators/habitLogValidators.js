const { z } = require('zod');
const { isValidDateKey } = require('../utils/calendarDate');

const dateKeySchema = z.string().refine(isValidDateKey, {
  message: 'Date must be a valid calendar date in YYYY-MM-DD format.'
});

const habitDateParamsSchema = z.object({
  habitId: z.string().regex(/^[a-f\d]{24}$/i, 'Habit ID must be a valid ObjectId.'),
  date: dateKeySchema
}).strict();

const dateParamsSchema = z.object({
  date: dateKeySchema
}).strict();

const completionBodySchema = z.preprocess(
  (body) => (body === undefined ? {} : body),
  z.object({
    actualValue: z.number().finite().min(0).optional(),
    notes: z.string().trim().max(500).optional()
  }).strict()
);

const historyQuerySchema = z.object({
  from: dateKeySchema.optional(),
  to: dateKeySchema.optional(),
  page: z.coerce.number().int().min(1).max(1000000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50)
}).strict().superRefine((query, context) => {
  if (query.from && query.to && query.from > query.to) {
    context.addIssue({
      code: 'custom',
      path: ['from'],
      message: 'The from date must not be after the to date.'
    });
  }
});

const calendarQuerySchema = z.object({
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Month must use YYYY-MM format.')
}).strict();

module.exports = {
  calendarQuerySchema,
  completionBodySchema,
  dateParamsSchema,
  habitDateParamsSchema,
  historyQuerySchema
};
