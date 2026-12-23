// routes/routineRoutes.js
const express = require('express');
const router = express.Router();
const classRoutineController = require('../controllers/classRoutineController');

router.get('/', classRoutineController.getAllRoutines); 
router.post('/', classRoutineController.createRoutine);
router.get('/class/:classId', classRoutineController.getClassRoutine);

// 🚀 Khadadka cusub ee Update iyo Delete sxb
router.put('/:id', classRoutineController.updateRoutine);
router.delete('/:id', classRoutineController.deleteRoutine);

module.exports = router;