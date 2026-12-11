const cors = require('cors');
const express = require('express');
const ApiError = require('./middleware/ApiError');
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');
const { corsOrigins } = require('./config/env');
const healthRoutes = require('./routes/healthRoutes');

const app = express();

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || corsOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new ApiError(403, 'CORS_ORIGIN_DENIED', 'This origin is not allowed.'));
    }
  })
);
app.use(express.json());
app.use('/api/health', healthRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
