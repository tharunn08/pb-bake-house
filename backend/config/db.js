'use strict';

const mysql = require('mysql2/promise');

// Debug (remove after deployment is working)
console.log("DB_HOST:", process.env.DB_HOST);
console.log("DB_PORT:", process.env.DB_PORT);
console.log("DB_USER:", process.env.DB_USER);
console.log("DB_NAME:", process.env.DB_NAME);
console.log(
  "DB_PASSWORD_LENGTH:",
  process.env.DB_PASSWORD ? process.env.DB_PASSWORD.length : 0
);

const dbConfig = {
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4_unicode_ci',
  dateStrings: true,
  multipleStatements: false,
};

const pool = mysql.createPool(dbConfig);

/**
 * Test database connection
 */
async function testConnection() {
  const conn = await pool.getConnection();
  await conn.ping();
  conn.release();
  console.log("✅ MySQL connected");
}

// Set charset for every new connection
pool.on("connection", (conn) => {
  conn.query("SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci");
});

module.exports = {
  pool,
  testConnection,
};
module.exports = { pool, testConnection };
