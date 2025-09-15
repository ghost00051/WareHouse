const express = require('express')
const router = express.Router()
const pool = require('../config/database')

router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT w.*, wp.name as parent_name 
      FROM warehouses w 
      LEFT JOIN warehouses wp ON w.parent_id = wp.id 
      ORDER BY w.name
    `)
    res.json(result.rows)
  } catch (error) {
    console.error('Error fetching warehouses:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const result = await pool.query(`
      SELECT w.*, wp.name as parent_name 
      FROM warehouses w 
      LEFT JOIN warehouses wp ON w.parent_id = wp.id 
      WHERE w.id = $1
    `, [id])
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Warehouse not found' })
    }
    
    res.json(result.rows[0])
  } catch (error) {
    console.error('Error fetching warehouse:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

router.post('/', async (req, res) => {
  try {
    const { name, parent_id, is_active = true } = req.body
    
    if (!name) {
      return res.status(400).json({ error: 'Name is required' })
    }
    
    const result = await pool.query(
      `INSERT INTO warehouses (name, parent_id, is_active) 
       VALUES ($1, $2, $3) 
       RETURNING *`,
      [name, parent_id, is_active]
    )
    
    res.status(201).json(result.rows[0])
  } catch (error) {
    console.error('Error creating warehouse:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const { name, parent_id, is_active } = req.body
    
    if (!name) {
      return res.status(400).json({ error: 'Name is required' })
    }
    
    const result = await pool.query(
      `UPDATE warehouses 
       SET name = $1, parent_id = $2, is_active = $3 
       WHERE id = $4 
       RETURNING *`,
      [name, parent_id, is_active, id]
    )
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Warehouse not found' })
    }
    
    res.json(result.rows[0])
  } catch (error) {
    console.error('Error updating warehouse:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params
    
    const balanceCheck = await pool.query(
      'SELECT COUNT(*) FROM product_balances WHERE warehouse_id = $1',
      [id]
    )
    
    if (parseInt(balanceCheck.rows[0].count) > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete warehouse with existing product balances' 
      })
    }
    
    const childrenCheck = await pool.query(
      'SELECT COUNT(*) FROM warehouses WHERE parent_id = $1',
      [id]
    )
    
    if (parseInt(childrenCheck.rows[0].count) > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete warehouse with child warehouses' 
      })
    }
    
    const result = await pool.query(
      'DELETE FROM warehouses WHERE id = $1 RETURNING *',
      [id]
    )
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Warehouse not found' })
    }
    
    res.json({ message: 'Warehouse deleted successfully' })
  } catch (error) {
    console.error('Error deleting warehouse:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

router.get('/tree/structure', async (req, res) => {
  try {
    const result = await pool.query(`
      WITH RECURSIVE warehouse_tree AS (
        SELECT id, name, parent_id, is_active, 1 as level
        FROM warehouses 
        WHERE parent_id IS NULL
        
        UNION ALL
        
        SELECT w.id, w.name, w.parent_id, w.is_active, wt.level + 1
        FROM warehouses w
        INNER JOIN warehouse_tree wt ON w.parent_id = wt.id
      )
      SELECT * FROM warehouse_tree ORDER BY level, name
    `)
    
    res.json(result.rows)
  } catch (error) {
    console.error('Error fetching warehouse tree:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

router.get('/active/list', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT id, name, parent_id 
      FROM warehouses 
      WHERE is_active = true 
      ORDER BY name
    `)
    res.json(result.rows)
  } catch (error) {
    console.error('Error fetching active warehouses:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

module.exports = router