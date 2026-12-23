const express = require('express');
const router = express.Router();
const studentDashboardController = require('../controllers/StudentDashboardContrroller');

router.get('/:id', studentDashboardController.getStudentDashboard);

module.exports = router;