const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const {
  upload,
  checkText,
  checkImage,
  checkVideo,
  checkPost,
  getDetectionStats
} = require('../controllers/ai-detection.controller');

// Всі маршрути потребують автентифікації
router.get('/stats', authenticateToken, getDetectionStats);
router.post('/text', authenticateToken, checkText);
router.post('/image', authenticateToken, upload.single('image'), checkImage);
router.post('/video', authenticateToken, upload.single('video'), checkVideo);
router.post('/post', authenticateToken, upload.single('image'), checkPost);

module.exports = router;

