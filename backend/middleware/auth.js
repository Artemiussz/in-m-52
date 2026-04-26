const jwt = require('jsonwebtoken');
const { db } = require('../config/database');

// Middleware для перевірки JWT токену
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: 'Токен доступу не надано' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Недійсний або прострочений токен' });
    }
    req.user = user;
    next();
  });
};

// Middleware для перевірки ролі користувача
const authorizeRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Не автентифіковано' });
    }

    db.get('SELECT role FROM users WHERE id = ?', [req.user.userId], (err, user) => {
      if (err) {
        return res.status(500).json({ error: 'Помилка перевірки прав доступу' });
      }
      
      if (!user || !roles.includes(user.role)) {
        return res.status(403).json({ error: 'Недостатньо прав доступу' });
      }
      
      next();
    });
  };
};

module.exports = { authenticateToken, authorizeRole };


