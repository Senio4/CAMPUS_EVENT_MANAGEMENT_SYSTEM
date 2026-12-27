const fs = require('node:fs');
const path = require('node:path');

module.exports = async function setup() {
  const dbPath = process.env.DB_PATH || './data/test.db';
  if (!dbPath.includes('test')) {
    throw new Error(`Refusing to reset ${dbPath}: tests must use a test database`);
  }

  const resolved = path.resolve(dbPath);
  for (const suffix of ['', '-shm', '-wal']) {
    if (fs.existsSync(resolved + suffix)) fs.unlinkSync(resolved + suffix);
  }

  fs.mkdirSync(path.dirname(resolved), { recursive: true });
  require('../../config/db');
  require('../../config/seed')();
};