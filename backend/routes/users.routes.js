const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUserById,
  getUserStats,
  updateUser,
  deleteUser
} = require('../controllers/users.controller');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

// Всі маршрути потребують автентифікації
router.use(authenticateToken);

// Отримання всіх користувачів (доступно всім авторизованим)
router.get('/', getAllUsers);

// Отримання користувача за ID
router.get('/:id', getUserById);

// Статистика користувача
router.get('/:id/stats', getUserStats);

// Оновлення користувача
router.put('/:id', updateUser);

// Видалення користувача (тільки адмін)
router.delete('/:id', authorizeRole('admin'), deleteUser);

module.exports = router;


