const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost
} = require('../controllers/posts.controller');
const { authenticateToken } = require('../middleware/auth');

// Валідація для створення/оновлення поста
const postValidation = [
  body('title')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Заголовок повинен бути від 1 до 200 символів'),
  body('content')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Контент не може бути порожнім')
];

// Публічні маршрути
router.get('/', getAllPosts);
router.get('/:id', getPostById);

// Захищені маршрути
router.post('/', authenticateToken, postValidation, createPost);
router.put('/:id', authenticateToken, postValidation, updatePost);
router.delete('/:id', authenticateToken, deletePost);

module.exports = router;


