const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2' } : undefined,
  namedPlaceholders: true,
  dateStrings: true,
});


pool.on('connection', (conn) => { conn.query("SET time_zone = '+00:00'"); });

const run = async (sql, params = []) => (await pool.execute(sql, params))[0];
const all = run;
const get = async (sql, params) => (await run(sql, params))[0];

module.exports = { pool, run, all, get };