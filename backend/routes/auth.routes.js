const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { register, login, getCurrentUser } = require('../controllers/auth.controller');
const { authenticateToken } = require('../middleware/auth');

// Валідація для реєстрації
const registerValidation = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 50 })
    .withMessage('Username повинен бути від 3 до 50 символів'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Невірний формат email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Пароль повинен містити мінімум 6 символів')
];

// Валідація для авторизації
const loginValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Невірний формат email'),
  body('password')
    .notEmpty()
    .withMessage('Пароль обов\'язковий')
];

// Маршрути
router.post('/register', registerValidation, register);
router.post('/login', loginValidation, login);
router.get('/me', authenticateToken, getCurrentUser);

module.exports = router;


