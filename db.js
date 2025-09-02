const mysql = require('mysql2/promise');
require('dotenv').config();

module.exports = async function() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'recipes_db'
  });
  return conn;
};
