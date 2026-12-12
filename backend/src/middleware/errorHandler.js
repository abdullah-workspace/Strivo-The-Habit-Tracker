function errorHandler(error, _req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = error.statusCode || error.status || 500;
  let code = error.code || 'INTERNAL_SERVER_ERROR';
  let message = statusCode >= 500 ? 'An unexpected server error occurred.' : error.message;

  if (error.name === 'ValidationError') {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    message = error.message;
  } else if (error.code === 11000) {
    statusCode = 409;
    code = 'DUPLICATE_RESOURCE';
    message = 'A resource with that value already exists.';
  } else if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    statusCode = 400;
    code = 'INVALID_JSON';
    message = 'Request body contains invalid JSON.';
  }

  if (statusCode >= 500) {
    console.error(error);
  }

  const response = {
    error: {
      code,
      message
    }
  };

  if (error.details) {
    response.error.details = error.details;
  }

  return res.status(statusCode).json(response);
}

module.exports = errorHandler;
