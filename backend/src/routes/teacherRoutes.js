const express = require('express');
const router = express.Router();

// 1. Soo jiido controller-ka macallimiinta
const teacherController = require('../controllers/teacherController');

// 2. DIIWAANGELINTA (POST): Ugu horrayn Multer (`uploadImage`) ayaa shaqaynaya si uu req.body u buuxiyo, ka dibna `addTeacher` sxb
router.post('/', teacherController.uploadImage, teacherController.addTeacher);

// 3. SOO SAARISTA (GET)
router.get('/', teacherController.getAllTeachers);

// 4. CUSBOONAYSIINTA (PUT)
router.put('/:id', teacherController.uploadImage, teacherController.updateTeacher);

// 5. TIRTIRISTA (DELETE)
router.delete('/:id', teacherController.deleteTeacher);

module.exports = router;