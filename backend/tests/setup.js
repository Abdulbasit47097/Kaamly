// Tests use a separate database so they never touch your demo data.
// Needs MongoDB running (e.g. `docker compose up -d mongo`).
const mongoose = require('mongoose');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_secret';
// One database per Jest worker so test files can run in parallel safely
const TEST_URI = (process.env.MONGO_URI_TEST || 'mongodb://localhost:27017/kaamly_test')
  + '_' + (process.env.JEST_WORKER_ID || '1');

async function connect() {
  // Jest's sandbox cannot run the driver's dynamic import('os'), so we hand it the module directly
  await mongoose.connect(TEST_URI, { runtimeAdapters: { os: require('os') } });
}
async function clear() {
  const collections = await mongoose.connection.db.collections();
  await Promise.all(collections.map((c) => c.deleteMany({})));
}
async function disconnect() {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
}

module.exports = { connect, clear, disconnect };
