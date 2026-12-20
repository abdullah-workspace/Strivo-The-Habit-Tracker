const cors = require('cors');
const express = require('express');
const ApiError = require('./middleware/ApiError');
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');
const { corsOrigins } = require('./config/env');
const authRoutes = require('./routes/authRoutes');
const achievementRoutes = require('./routes/achievementRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const habitLogRoutes = require('./routes/habitLogRoutes');
const habitRoutes = require('./routes/habitRoutes');
const healthRoutes = require('./routes/healthRoutes');
const userRoutes = require('./routes/userRoutes');
const { httpMetrics, metricsRegister } = require('./middleware/httpMetrics');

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
app.use(httpMetrics);
app.use('/api/auth', authRoutes);
app.use('/api/achievements', achievementRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/users', userRoutes);
app.use('/api/habits', habitRoutes);
app.use('/api/habit-logs', habitLogRoutes);
app.use('/api/health', healthRoutes);

app.get('/metrics', async (req, res) => {
  res.set('Content-Type', metricsRegister.contentType);
  res.send(await metricsRegister.metrics());
});

app.use(notFound);
app.use(errorHandler);

module.exports = app;
