const express = require('express');
const router = express.Router();
const statsController = require('../controllers/statsController');

router.get('/dashboard-summary', statsController.getStats);

module.exports = router;