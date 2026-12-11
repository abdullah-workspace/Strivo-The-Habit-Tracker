const mongoose = require('mongoose');
const { mongodbUri } = require('./env');

async function connectDatabase() {
  if (!mongodbUri) {
    throw new Error('MONGODB_URI is required to connect to MongoDB.');
  }

  await mongoose.connect(mongodbUri);
}

module.exports = connectDatabase;
