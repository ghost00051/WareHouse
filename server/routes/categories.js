const express = require('express')
const pool = require('../config/database')
const { authenticateToken, requireRole } = require('../middleware/auth')

const router = express.Router()

router.get('/tree/select', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(`
      WITH RECURSIVE category_tree AS (
        SELECT 
          id, 
          name, 
          parent_id,
          1 as level,
          name::text as path  
        FROM categories 
        WHERE parent_id IS NULL
        
        UNION ALL
        
        SELECT 
          c.id, 
          c.name, 
          c.parent_id,
          ct.level + 1 as level,
          (ct.path || ' > ' || c.name)::text as path 
        FROM categories c
        INNER JOIN category_tree ct ON c.parent_id = ct.id
      )
      SELECT 
        id,
        name,
        parent_id,
        level,
        path
      FROM category_tree 
      ORDER BY path
    `)

    const treeData = result.rows.map(category => ({
      value: category.id,
      label: category.path,
      name: category.name, 
      level: category.level,
      parent_id: category.parent_id
    }))

    res.json(treeData)
  } catch (error) {
    console.error('Error fetching category tree for select:', error)
    res.status(500).json({ error: 'Ошибка сервера' })
  }
})

router.get('/tree', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(`
      WITH RECURSIVE category_tree AS (
        SELECT 
          id, 
          name, 
          parent_id,
          1 as level,
          name::text as path  
        FROM categories 
        WHERE parent_id IS NULL
        
        UNION ALL
        
        SELECT 
          c.id, 
          c.name, 
          c.parent_id,
          ct.level + 1 as level,
          (ct.path || ' > ' || c.name)::text as path 
        FROM categories c
        INNER JOIN category_tree ct ON c.parent_id = ct.id
      )
      SELECT * FROM category_tree ORDER BY path
    `)

    res.json(result.rows)
  } catch (error) {
    console.error('Error fetching category tree:', error)
    res.status(500).json({ error: 'Ошибка сервера' })
  }
})

router.get('/', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        c.id,
        c.name,
        c.parent_id,
        p.name as parent_name,
        c.created_at
      FROM categories c
      LEFT JOIN categories p ON c.parent_id = p.id
      ORDER BY COALESCE(p.name, c.name), c.name
    `)

    res.json(result.rows)
  } catch (error) {
    console.error('Error fetching categories:', error)
    res.status(500).json({ error: 'Ошибка сервера' })
  }
})

router.post(
  '/',
  authenticateToken,
  requireRole(['admin', 'storekeeper']),
  async (req, res) => {
    try {
      const { name, parent_id } = req.body

      if (!name) {
        return res.status(400).json({ error: 'Название категории обязательно' })
      }

      const result = await pool.query(
        `INSERT INTO categories (name, parent_id) 
       VALUES ($1, $2) 
       RETURNING id, name, parent_id, created_at`,
        [name, parent_id || null]
      )

      res.status(201).json({
        message: 'Категория создана успешно',
        category: result.rows[0]
      })
    } catch (error) {
      console.error('Error creating category:', error)
      res.status(500).json({ error: 'Ошибка сервера' })
    }
  }
)

router.put(
  '/:id',
  authenticateToken,
  requireRole(['admin', 'storekeeper']),
  async (req, res) => {
    try {
      const { id } = req.params
      const { name, parent_id } = req.body

      if (!name) {
        return res.status(400).json({ error: 'Название категории обязательно' })
      }

      if (parent_id) {
        if (parseInt(id) === parseInt(parent_id)) {
          return res
            .status(400)
            .json({ error: 'Категория не может быть родителем самой себя' })
        }

        const checkCycle = await pool.query(
          `WITH RECURSIVE parent_categories AS (
          SELECT id, parent_id FROM categories WHERE id = $1
          UNION ALL
          SELECT c.id, c.parent_id FROM categories c
          INNER JOIN parent_categories pc ON c.id = pc.parent_id
        ) SELECT EXISTS (SELECT 1 FROM parent_categories WHERE id = $2) as has_cycle`,
          [parent_id, id]
        )

        if (checkCycle.rows[0].has_cycle) {
          return res
            .status(400)
            .json({
              error: 'Невозможно создать циклическую ссылку в дереве категорий'
            })
        }
      }

      const result = await pool.query(
        `UPDATE categories 
       SET name = $1, parent_id = $2 
       WHERE id = $3 
       RETURNING id, name, parent_id, created_at`,
        [name, parent_id || null, id]
      )

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Категория не найдена' })
      }

      res.json({
        message: 'Категория обновлена успешно',
        category: result.rows[0]
      })
    } catch (error) {
      console.error('Error updating category:', error)
      res.status(500).json({ error: 'Ошибка сервера' })
    }
  }
)

router.get('/:id/subcategories', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params

    const result = await pool.query(`
      WITH RECURSIVE subcategories AS (
        SELECT id, name, parent_id, 1 as level
        FROM categories 
        WHERE parent_id = $1
        
        UNION ALL
        
        SELECT c.id, c.name, c.parent_id, sc.level + 1 as level
        FROM categories c
        INNER JOIN subcategories sc ON c.parent_id = sc.id
      )
      SELECT 
        id,
        name,
        parent_id,
        level
      FROM subcategories 
      ORDER BY level, name
    `, [id])

    res.json(result.rows)
  } catch (error) {
    console.error('Error fetching subcategories:', error)
    res.status(500).json({ error: 'Ошибка сервера' })
  }
})

router.delete(
  '/:id',
  authenticateToken,
  requireRole(['admin']),
  async (req, res) => {
    try {
      const { id } = req.params

      const productsCheck = await pool.query(
        `SELECT COUNT(*) FROM products 
       WHERE category_id IN (
         WITH RECURSIVE subcategories AS (
           SELECT id FROM categories WHERE id = $1
           UNION ALL
           SELECT c.id FROM categories c
           INNER JOIN subcategories sc ON c.parent_id = sc.id
         )
         SELECT id FROM subcategories
       )`,
        [id]
      )

      if (productsCheck.rows[0].count > 0) {
        return res.status(400).json({
          error:
            'Невозможно удалить категорию, так как в ней или её подкатегориях есть товары'
        })
      }

      const result = await pool.query(
        'DELETE FROM categories WHERE id = $1 RETURNING id',
        [id]
      )

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Категория не найдена' })
      }

      res.json({ message: 'Категория удалена успешно' })
    } catch (error) {
      console.error('Error deleting category:', error)
      res.status(500).json({ error: 'Ошибка сервера' })
    }
  }
)

router.get('/:id/products', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params

    const result = await pool.query(
      `
      WITH RECURSIVE subcategories AS (
        SELECT id FROM categories WHERE id = $1
        UNION ALL
        SELECT c.id FROM categories c
        INNER JOIN subcategories sc ON c.parent_id = sc.id
      )
      SELECT 
        p.id,
        p.name,
        p.description,
        p.unit,
        p.photo_url,
        p.created_at,
        c.name as category_name,
        COALESCE(SUM(pb.quantity), 0) as total_quantity
      FROM products p
      JOIN categories c ON p.category_id = c.id
      LEFT JOIN product_balances pb ON p.id = pb.product_id
      WHERE c.id IN (SELECT id FROM subcategories)
      GROUP BY p.id, p.name, p.description, p.unit, p.photo_url, p.created_at, c.name
      ORDER BY p.name
    `,
      [id]
    )

    res.json(result.rows)
  } catch (error) {
    console.error('Error fetching category products:', error)
    res.status(500).json({ error: 'Ошибка сервера' })
  }
})

module.exports = router
