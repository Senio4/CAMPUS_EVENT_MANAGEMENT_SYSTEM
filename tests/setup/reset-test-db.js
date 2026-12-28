const fs = require('node:fs');
const path = require('node:path');

module.exports = async function setup() {
  if (!String(process.env.DB_NAME).includes('test')) {
    throw new Error(`Refusing to reset ${process.env.DB_NAME}: tests must use a test database`);
  }
  const db = require('../../config/db');
  const schema = fs.readFileSync(path.join(__dirname, '../../db/schema.sql'), 'utf8');

  for (const table of ['registrations', 'events', 'users']) {
    await db.pool.query(`DROP TABLE IF EXISTS ${table}`);
  }
  for (const sql of schema.split(';').map((s) => s.trim()).filter(Boolean)) {
    await db.pool.query(sql);
  }
  await require('../../config/seed')();
  await db.pool.end();
};
