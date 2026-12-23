const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const multer = require('multer');
const path = require('path');

// 1. Habaynta meesha sawirada la dhigayo (Upload Setup)
const storage = multer.diskStorage({
    destination: './uploads/',
    filename: (req, file, cb) => {
        cb(null, 'STUDENT-' + Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 2000000 }, // 2MB Max
    fileFilter: (req, file, cb) => {
        const fileTypes = /jpeg|jpg|png|gif/;
        const extname = fileTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = fileTypes.test(file.mimetype);
        if (mimetype && extname) return cb(null, true);
        
        // ✅ Waxaa laga dhigay Error Object sax ah si uusan server-ku u crash-garayn
        cb(new Error('Cilad: Kaliya sawirada waa la ogolyahay!'), false);
    }
});

// 2. Jidadka (Routes)
router.get('/', studentController.getAllStudents);
router.get('/:id', studentController.getStudentById);

// Post cusub oo leh sawir
router.post('/', upload.single('photo'), studentController.addStudent);

// Update leh sawir (PUT)
router.put('/:id', upload.single('photo'), studentController.updateStudent);

// Delete
router.delete('/:id', studentController.deleteStudent);

module.exports = router;