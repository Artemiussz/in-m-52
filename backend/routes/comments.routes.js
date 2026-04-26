const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getAllComments,
  getCommentById,
  createComment,
  updateComment,
  deleteComment
} = require('../controllers/comments.controller');
const { authenticateToken } = require('../middleware/auth');

// Валідація для створення/оновлення коментаря
const commentValidation = [
  body('content')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Коментар не може бути порожнім'),
  body('postId')
    .isInt()
    .withMessage('ID поста повинен бути числом')
];

// Публічні маршрути
router.get('/', getAllComments);
router.get('/:id', getCommentById);

// Захищені маршрути
router.post('/', authenticateToken, commentValidation, createComment);
router.put('/:id', authenticateToken, commentValidation, updateComment);
router.delete('/:id', authenticateToken, deleteComment);

module.exports = router;


