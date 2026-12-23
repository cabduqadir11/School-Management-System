const express = require('express');
const router = express.Router();
const marksController = require('../controllers/marksController');

// Wadooyinka API-yada Marks
router.get('/', marksController.getAllMarks);
router.get('/student-ranks', marksController.getStudentRanks); // 🟢 Waddada cusub ee Rank-ka ardayda
router.post('/', marksController.createMark);
router.put('/:id', marksController.updateMark);
router.delete('/:id', marksController.deleteMark);

module.exports = router;