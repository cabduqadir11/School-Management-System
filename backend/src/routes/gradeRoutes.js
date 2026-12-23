const express = require('express');
const router = express.Router();
const gradeController = require('../controllers/gradeController');

// Wadooyinka API-yada Grades
router.get('/', gradeController.getAllGrades);
router.post('/', gradeController.createGrade);
router.put('/:id', gradeController.updateGrade);
router.delete('/:id', gradeController.deleteGrade);

module.exports = router;