const ApiError = require('./ApiError');

function validateBody(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message
      }));

      return next(new ApiError(400, 'VALIDATION_ERROR', 'Request validation failed.', details));
    }

    req.body = result.data;
    return next();
  };
}

module.exports = validateBody;
