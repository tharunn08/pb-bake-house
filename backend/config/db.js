'use strict';
const mysql = require('mysql2/promise');

console.log("DB_HOST:", process.env.DB_HOST);
console.log("DB_PORT:", process.env.DB_PORT);
console.log("DB_USER:", process.env.DB_USER);
console.log("DB_NAME:", process.env.DB_NAME);
console.log("DB_PASSWORD_LENGTH:", process.env.DB_PASSWORD ? process.env.DB_PASSWORD.length : 0);

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'pb_bake_house',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  // Use the FULL collation name (not just 'utf8mb4', which silently defaults to
  // utf8mb4_general_ci and clashes with our utf8mb4_unicode_ci tables ->
  // "Illegal mix of collations" on every string comparison / JOIN).
  charset: 'utf8mb4_unicode_ci',
  dateStrings: true,
  multipleStatements: false,
});

/** Creates the database if it does not exist, then verifies the pool. */
async function testConnection() {
  const boot = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
  });
  await boot.query(
    `CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'pb_bake_house'}\`
     CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await boot.end();

  const conn = await pool.getConnection();
  await conn.ping();
  conn.release();
  console.log('✅ MySQL connected');
}

// Every fresh pool connection re-declares its collation so string literals and
// columns always compare under the same rule.
pool.on('connection', c => {
  c.query("SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci");
});

module.exports = { pool, testConnection };
