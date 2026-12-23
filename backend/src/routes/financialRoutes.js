const express = require('express');
const router = express.Router();
const { getFinancialSummary } = require('../controllers/financialController');

router.get('/summary', getFinancialSummary);

module.exports = router;