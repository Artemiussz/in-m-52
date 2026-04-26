const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db } = require('../config/database');
const { validationResult } = require('express-validator');

// Реєстрація нового користувача
const register = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { username, email, password } = req.body;

  // Перевірка чи існує користувач
  db.get('SELECT * FROM users WHERE email = ? OR username = ?', [email, username], (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Помилка бази даних' });
    }

    if (user) {
      return res.status(400).json({ error: 'Користувач з таким email або username вже існує' });
    }

    // Хешування паролю
    bcrypt.hash(password, 10, (err, hashedPassword) => {
      if (err) {
        return res.status(500).json({ error: 'Помилка обробки паролю' });
      }

      // Створення користувача
      db.run(
        'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
        [username, email, hashedPassword],
        function(err) {
          if (err) {
            return res.status(500).json({ error: 'Помилка створення користувача' });
          }

          // Запис активності
          db.run(
            'INSERT INTO user_activity (user_id, action_type, entity_type) VALUES (?, ?, ?)',
            [this.lastID, 'register', 'user']
          );

          res.status(201).json({
            message: 'Користувача успішно зареєстровано',
            userId: this.lastID
          });
        }
      );
    });
  });
};

// Авторизація користувача
const login = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, password } = req.body;

  db.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Помилка бази даних' });
    }

    if (!user) {
      return res.status(401).json({ error: 'Невірний email або пароль' });
    }

    // Перевірка паролю
    bcrypt.compare(password, user.password, (err, isMatch) => {
      if (err) {
        return res.status(500).json({ error: 'Помилка перевірки паролю' });
      }

      if (!isMatch) {
        return res.status(401).json({ error: 'Невірний email або пароль' });
      }

      // Запис активності
      db.run(
        'INSERT INTO user_activity (user_id, action_type, entity_type) VALUES (?, ?, ?)',
        [user.id, 'login', 'user']
      );

      // Генерація JWT токену
      const token = jwt.sign(
        { userId: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
      );

      res.json({
        message: 'Успішна авторизація',
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role
        }
      });
    });
  });
};

// Отримання поточного користувача
const getCurrentUser = (req, res) => {
  db.get('SELECT id, username, email, role, created_at FROM users WHERE id = ?', 
    [req.user.userId], 
    (err, user) => {
      if (err) {
        return res.status(500).json({ error: 'Помилка бази даних' });
      }

      if (!user) {
        return res.status(404).json({ error: 'Користувача не знайдено' });
      }

      res.json(user);
    }
  );
};

module.exports = { register, login, getCurrentUser };


