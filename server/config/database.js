const { Pool } = require('pg')
require('dotenv').config()

const pool = new Pool({
  user: process.env.PGUSER,
  host: process.env.PGHOST,
  database: process.env.PGDATABASE,
  password: process.env.PGPASSWORD,
  port: process.env.PGPORT,
  client_encoding: 'UTF8', 
  connectionTimeoutMillis: 5000,
  idleTimeoutMillis: 30000,
})

module.exports = pool