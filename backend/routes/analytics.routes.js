const express = require('express');
const router = express.Router();
const {
  getGeneralStats,
  getActivityStats,
  getContentBySource,
  getContentDynamics
} = require('../controllers/analytics.controller');
const { authenticateToken } = require('../middleware/auth');

// Всі маршрути аналітики потребують автентифікації
router.use(authenticateToken);

router.get('/general', getGeneralStats);
router.get('/activity', getActivityStats);
router.get('/sources', getContentBySource);
router.get('/dynamics', getContentDynamics);

module.exports = router;


