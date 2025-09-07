const express = require('express');
const pool = require('../config/database');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { hashPassword } = require('../utils/bcrypt');

const router = express.Router();


router.get('/', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, username, full_name, role, created_at FROM users ORDER BY created_at DESC'
    )
    res.json(result.rows)
  } catch (error) {
    console.error('Ошибка при получении пользователей:', error)
    res.status(500).json({ error: 'Ошибка сервера' })
  }
})

router.post(
  '/',
  authenticateToken,
  requireRole(['admin']),
  async (req, res) => {
    try {
      const { username, password, full_name, role } = req.body

      if (!username || !password || !full_name || !role) {
        return res.status(400).json({ error: 'Все поля обязательны' })
      }

      const existingUser = await pool.query(
        'SELECT id FROM users WHERE username = $1',
        [username]
      )

      if (existingUser.rows.length > 0) {
        return res.status(400).json({ error: 'Пользователь уже существует' })
      }

      const passwordHash = await hashPassword(password)

      const result = await pool.query(
        'INSERT INTO users (username, password_hash, full_name, role) VALUES ($1, $2, $3, $4) RETURNING id, username, full_name, role',
        [username, passwordHash, full_name, role]
      )

      res.status(201).json({
        message: 'Пользователь создан успешно',
        user: result.rows[0]
      })
    } catch (error) {
      console.error('Ошибка при создании пользователя:', error)
      res.status(500).json({ error: 'Ошибка сервера' })
    }
  }
)

module.exports = router
