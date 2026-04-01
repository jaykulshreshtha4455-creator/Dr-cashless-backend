'use strict';

const mysql = require('mysql2/promise');

let pool;

function createPool() {
  const databaseUrl = process.env.DATABASE_URL;

  if (databaseUrl) {
    // Parse Railway-style DATABASE_URL: mysql://user:pass@host:port/dbname
    const url = new URL(databaseUrl);
    pool = mysql.createPool({
      host: url.hostname,
      port: Number(url.port) || 3306,
      user: url.username,
      password: url.password,
      database: url.pathname.replace(/^\//, ''),
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      timezone: '+00:00',
    });
  } else {
    pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'dr_cashless',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      timezone: '+00:00',
    });
  }

  return pool;
}

// Export a singleton pool
module.exports = createPool();
