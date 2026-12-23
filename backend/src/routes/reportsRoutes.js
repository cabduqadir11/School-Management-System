const express = require('express');
const router = express.Router();
const { getStudentReport, getTeacherReport } = require('../controllers/reportsController');

router.get('/students', getStudentReport);
router.get('/teachers', getTeacherReport);

module.exports = router;