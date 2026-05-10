const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host:     process.env.SUPABASE_HOST,
  port:     process.env.SUPABASE_PORT,
  database: process.env.SUPABASE_DATABASE,
  user:     process.env.SUPABASE_USER,
  password: process.env.SUPABASE_PASSWORD,
  ssl: { rejectUnauthorized: false },
});

pool.connect((err, client, release) => {
  if (err) {
    console.error('Database connection failed:', err.message);
  } else {
    console.log('Connected to Supabase PostgreSQL');
    release();
  }
});

module.exports = pool;
