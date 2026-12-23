const express = require('express');
const router = express.Router();
const examController = require('../controllers/examController');

// Postman / Frontend API Endpoints:
router.post('/', examController.createExam);         // POST /api/exams
router.get('/', examController.getAllExams);          // GET /api/exams
router.get('/:id', examController.getExamById);       // GET /api/exams/:id
router.put('/:id', examController.updateExam);        // PUT /api/exams/:id
router.delete('/:id', examController.deleteExam);     // DELETE /api/exams/:id

module.exports = router;