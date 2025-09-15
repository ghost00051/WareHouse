const express = require('express');
const multer = require('multer');
const path = require('path');
const pool = require('../config/database');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/products/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'product-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  },
  fileFilter: function (req, file, cb) {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Разрешены только изображения'), false);
    }
  }
});

router.get('/', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 50, search, category_id } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT 
        p.id,
        p.name,
        p.description,
        p.unit,
        p.photo_url,
        p.category_id,
        p.created_at,
        c.name as category_name,
        COALESCE(SUM(pb.quantity), 0) as total_quantity
      FROM products p
      JOIN categories c ON p.category_id = c.id
      LEFT JOIN product_balances pb ON p.id = pb.product_id
    `;

    let countQuery = `
      SELECT COUNT(*) 
      FROM products p
      JOIN categories c ON p.category_id = c.id
    `;

    const whereConditions = [];
    const queryParams = [];

    if (search) {
      whereConditions.push(`p.name ILIKE $${queryParams.length + 1}`);
      queryParams.push(`%${search}%`);
    }

    if (category_id) {
      whereConditions.push(`p.category_id = $${queryParams.length + 1}`);
      queryParams.push(category_id);
    }

    if (whereConditions.length > 0) {
      const whereClause = ' WHERE ' + whereConditions.join(' AND ');
      query += whereClause;
      countQuery += whereClause;
    }

    query += `
      GROUP BY p.id, p.name, p.description, p.unit, p.photo_url, p.category_id, p.created_at, c.name
      ORDER BY p.name
      LIMIT $${queryParams.length + 1} OFFSET $${queryParams.length + 2}
    `;

    queryParams.push(limit, offset);

    const productsResult = await pool.query(query, queryParams);
    
    const countResult = await pool.query(countQuery, queryParams.slice(0, -2));
    const totalCount = parseInt(countResult.rows[0].count);

    res.json({
      products: productsResult.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalCount,
        pages: Math.ceil(totalCount / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const productResult = await pool.query(`
      SELECT 
        p.*,
        c.name as category_name,
        c.parent_id as category_parent_id
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE p.id = $1
    `, [id]);

    if (productResult.rows.length === 0) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    const balancesResult = await pool.query(`
      SELECT 
        pb.quantity,
        pb.location,
        pb.updated_at,
        w.name as warehouse_name,
        w.id as warehouse_id
      FROM product_balances pb
      JOIN warehouses w ON pb.warehouse_id = w.id
      WHERE pb.product_id = $1
      ORDER BY w.name
    `, [id]);

    const historyResult = await pool.query(`
      SELECT 
        d.type,
        d.created_at,
        d.contractor,
        d.object,
        d.notes,
        di.quantity,
        wf.name as warehouse_from,
        wt.name as warehouse_to,
        u.full_name as created_by
      FROM documents d
      JOIN document_items di ON d.id = di.document_id
      LEFT JOIN warehouses wf ON d.warehouse_id_from = wf.id
      LEFT JOIN warehouses wt ON d.warehouse_id_to = wt.id
      JOIN users u ON d.created_by = u.id
      WHERE di.product_id = $1
      ORDER BY d.created_at DESC
      LIMIT 50
    `, [id]);

    const product = productResult.rows[0];
    product.balances = balancesResult.rows;
    product.history = historyResult.rows;

    res.json(product);
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

router.post('/', authenticateToken, requireRole(['admin', 'storekeeper']), upload.single('photo'), async (req, res) => {
  try {
    const { name, description, category_id, unit } = req.body;

    if (!name || !category_id || !unit) {
      return res.status(400).json({ 
        error: 'Название, категория и единица измерения обязательны' 
      });
    }

    const categoryCheck = await pool.query(
      'SELECT id FROM categories WHERE id = $1',
      [category_id]
    );

    if (categoryCheck.rows.length === 0) {
      return res.status(400).json({ error: 'Категория не найдена' });
    }

    const photoUrl = req.file ? `/uploads/products/${req.file.filename}` : null;

    const result = await pool.query(
      `INSERT INTO products (name, description, category_id, unit, photo_url) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING *`,
      [name, description, category_id, unit, photoUrl]
    );

    res.status(201).json({
      message: 'Товар создан успешно',
      product: result.rows[0]
    });
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

router.put('/:id', authenticateToken, requireRole(['admin', 'storekeeper']), upload.single('photo'), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, category_id, unit } = req.body;

    let photoUrl = null;
    if (req.file) {
      photoUrl = `/uploads/products/${req.file.filename}`;
    }

    const result = await pool.query(
      `UPDATE products 
       SET name = $1, description = $2, category_id = $3, unit = $4, 
           photo_url = COALESCE($5, photo_url)
       WHERE id = $6 
       RETURNING *`,
      [name, description, category_id, unit, photoUrl, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    res.json({
      message: 'Товар обновлен успешно',
      product: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

router.delete('/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;

    const balancesCheck = await pool.query(
      'SELECT SUM(quantity) as total_quantity FROM product_balances WHERE product_id = $1',
      [id]
    );

    if (parseInt(balancesCheck.rows[0].total_quantity) > 0) {
      return res.status(400).json({ 
        error: 'Невозможно удалить товар, так как есть остатки на складах' 
      });
    }

    const result = await pool.query(
      'DELETE FROM products WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    res.json({ message: 'Товар удален успешно' });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

module.exports = router;