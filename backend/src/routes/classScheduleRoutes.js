// routes/classScheduleRoutes.js
const express = require('express');
const router = express.Router();
const scheduleController = require('../controllers/classScheduleController');

router.post('/', scheduleController.createSchedule);
router.get('/', scheduleController.getAllSchedules);
router.delete('/:id', scheduleController.deleteSchedule);

module.exports = router;