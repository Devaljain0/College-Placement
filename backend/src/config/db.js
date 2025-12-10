require('dotenv').config();
const { Pool } = require('pg');
const bcrypt= require('bcrypt')

const pool = new Pool({
  connectionString: process.env.DB_URL,
});

pool.connect()
  .then(() => console.log('✅ Connected to PostgreSQL database'))
  .catch(err => console.error('❌ Connection error:', err.stack));



module.exports = {
  query: (text, params) => pool.query(text, params),
};