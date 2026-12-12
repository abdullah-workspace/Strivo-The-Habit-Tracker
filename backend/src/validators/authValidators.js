const { z } = require('zod');

function isValidTimezone(timezone) {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: timezone });
    return true;
  } catch (_error) {
    return false;
  }
}

const emailSchema = z
  .string()
  .trim()
  .email()
  .max(254)
  .transform((email) => email.toLowerCase());

const passwordSchema = z
  .string()
  .min(8)
  .max(72)
  .refine((password) => Buffer.byteLength(password, 'utf8') <= 72, {
    message: 'Password must be at most 72 bytes.'
  });

const loginPasswordSchema = z
  .string()
  .min(1)
  .max(72)
  .refine((password) => Buffer.byteLength(password, 'utf8') <= 72, {
    message: 'Password must be at most 72 bytes.'
  });

const timezoneSchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .refine(isValidTimezone, { message: 'Timezone must be a valid IANA timezone.' });

const registerSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    email: emailSchema,
    password: passwordSchema,
    timezone: timezoneSchema
  })
  .strict();

const loginSchema = z
  .object({
    email: emailSchema,
    password: loginPasswordSchema
  })
  .strict();

const updateProfileSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    timezone: timezoneSchema.optional()
  })
  .strict()
  .refine((profile) => Object.keys(profile).length > 0, {
    message: 'At least one profile field must be provided.'
  });

const emptyBodySchema = z.preprocess(
  (body) => (body === undefined ? {} : body),
  z.object({}).strict()
);

module.exports = {
  emptyBodySchema,
  loginSchema,
  registerSchema,
  updateProfileSchema
};
