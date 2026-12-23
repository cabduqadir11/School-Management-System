const express = require('express');
const router = express.Router();
const assignmentController = require('../controllers/assignmentController'); // Hubi in jidku (path) sax yahay

// Khadka 7-aad ee dhibka keenaya sxb:
router.get('/', assignmentController.getAllAssignments); 
router.post('/create', assignmentController.createAssignment);
router.put('/:id', assignmentController.updateAssignment);
router.delete('/:id', assignmentController.deleteAssignment);

module.exports = router;