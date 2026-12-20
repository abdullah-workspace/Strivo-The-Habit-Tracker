const client = require('prom-client');

const register = new client.Registry();

client.collectDefaultMetrics({ register });

const requestCount = new client.Counter({
  name: 'strivo_http_requests_total',
  help: 'Total number of HTTP requests handled by the Strivo API',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register]
});

const requestDuration = new client.Histogram({
  name: 'strivo_http_request_duration_seconds',
  help: 'Duration of HTTP requests handled by the Strivo API',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.005, 0.01, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
  registers: [register]
});

const httpMetrics = (req, res, next) => {
  if (req.path === '/metrics') {
    return next();
  }

  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const labels = {
      method: req.method,
      route: req.route?.path ? `${req.baseUrl}${req.route.path}` : req.path,
      status_code: String(res.statusCode)
    };
    const durationSeconds =
      Number(process.hrtime.bigint() - start) / 1e9;

    requestCount.inc(labels);
    requestDuration.observe(labels, durationSeconds);
  });

  next();
};

module.exports = {
  httpMetrics,
  metricsRegister: register
};
