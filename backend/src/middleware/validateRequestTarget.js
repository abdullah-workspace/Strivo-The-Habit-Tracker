const ApiError = require('./ApiError');

function validateRequestTarget(target, schema, assignValidatedValue = false) {
  return (req, _res, next) => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message
      }));
      return next(new ApiError(400, 'VALIDATION_ERROR', 'Request validation failed.', details));
    }

    if (assignValidatedValue) {
      req[`validated${target[0].toUpperCase()}${target.slice(1)}`] = result.data;
    }
    return next();
  };
}

module.exports = validateRequestTarget;
