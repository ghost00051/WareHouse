const express = require('express')
const app = express()
const multer = require('multer')
const path = require('path')
const cors = require('cors')
const authRoutes = require('./routes/auth')
const userRoutes = require('./routes/user')
const pool = require('./config/database')
const { hashPassword } = require('./utils/bcrypt')

console.log(
  'ENV:',
  process.env.PGDATABASE,
  process.env.PGUSER,
  process.env.PGPASSWORD
)

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)

async function createTables () {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        full_name VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'storekeeper', 'viewer')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `)

    await pool.query(`
      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        parent_id INTEGER REFERENCES categories(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `)

    await pool.query(`
      CREATE TABLE IF NOT EXISTS warehouses (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        parent_id INTEGER REFERENCES warehouses(id) ON DELETE CASCADE,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `)

    await pool.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
        unit VARCHAR(50) NOT NULL,
        photo_url VARCHAR(500),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `)

    await pool.query(`
      CREATE TABLE IF NOT EXISTS product_balances (
        product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        warehouse_id INTEGER NOT NULL REFERENCES warehouses(id) ON DELETE CASCADE,
        quantity DECIMAL NOT NULL DEFAULT 0,
        location VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (product_id, warehouse_id)
      );
    `)

    await pool.query(`
      CREATE TABLE IF NOT EXISTS documents (
        id SERIAL PRIMARY KEY,
        type VARCHAR(50) NOT NULL CHECK (type IN ('income', 'expense', 'transfer')),
        warehouse_id_from INTEGER REFERENCES warehouses(id) ON DELETE SET NULL,
        warehouse_id_to INTEGER REFERENCES warehouses(id) ON DELETE SET NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        contractor VARCHAR(255),
        object VARCHAR(255),
        notes TEXT
      );
    `)

    await pool.query(`
      CREATE TABLE IF NOT EXISTS document_items (
        id SERIAL PRIMARY KEY,
        document_id INTEGER NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
        product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        quantity DECIMAL NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `)

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_categories_parent_id ON categories(parent_id);
    `)

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_warehouses_parent_id ON warehouses(parent_id);
    `)

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
    `)

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_product_balances_warehouse_id ON product_balances(warehouse_id);
    `)

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_documents_created_by ON documents(created_by);
    `)

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_documents_type ON documents(type);
    `)

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_document_items_document_id ON document_items(document_id);
    `)

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_document_items_product_id ON document_items(product_id);
    `)

    console.log('All warehouse tables created successfully!')

    await insertInitialData()
  } catch (error) {
    console.error('Error creating tables:', error)
  }
}

async function insertInitialData() {
  try {
    const existingUsers = await pool.query('SELECT COUNT(*) FROM users');
    const existingWarehouses = await pool.query('SELECT COUNT(*) FROM warehouses');

    if (existingUsers.rows[0].count > 0 && existingWarehouses.rows[0].count > 0) {
      console.log('Initial data already exists, skipping insertion');
      return;
    }

    await pool.query(
      `INSERT INTO warehouses (name, parent_id) 
       VALUES ('Основной', NULL) 
       ON CONFLICT (name) DO NOTHING`
    );

    await pool.query(
      `INSERT INTO warehouses (name, parent_id) 
       VALUES ('Монтаж(Производство)', NULL) 
       ON CONFLICT (name) DO NOTHING`
    );

    const passwordHash = await hashPassword('admin123');
    await pool.query(
      `INSERT INTO users (username, password_hash, full_name, role) 
       VALUES ($1, $2, $3, $4) 
       ON CONFLICT (username) DO NOTHING`,
      ['admin', passwordHash, 'Генеральный Директор', 'admin']
    );

    console.log('Initial data inserted successfully! (only warehouses and admin user)');
  } catch (error) {
    console.error('Error inserting initial data:', error);
  }
}

async function updateProductBalance (productId, warehouseId, quantityChange) {
  try {
    await pool.query(
      `
      INSERT INTO product_balances (product_id, warehouse_id, quantity)
      VALUES ($1, $2, $3)
      ON CONFLICT (product_id, warehouse_id)
      DO UPDATE SET 
        quantity = product_balances.quantity + $3,
        updated_at = CURRENT_TIMESTAMP
    `,
      [productId, warehouseId, quantityChange]
    )
  } catch (error) {
    console.error('Error updating product balance:', error)
    throw error
  }
}

createTables()

async function startServer () {
  try {
    await createTables()

    const PORT = process.env.PORT || 3001
    app.listen(PORT, () => {
      console.log(`Сервер запущен на порту ${PORT}`)
    })
  } catch (error) {
    console.error('Error starting server:', error)
  }
}
startServer()
module.exports = updateProductBalance
