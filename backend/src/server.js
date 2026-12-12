const app = require('./app');
const connectDatabase = require('./config/database');
const { port, validateJwtConfig } = require('./config/env');

async function startServer() {
  validateJwtConfig();
  await connectDatabase();

  app.listen(port, () => {
    console.log(`Strivo API listening on port ${port}.`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start Strivo API.', error);
  process.exitCode = 1;
});
