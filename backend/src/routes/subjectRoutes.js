const express = require('express');
const router = express.Router();
const subjectController = require('../controllers/subjectController');

// 1. Maadooyinka core-ka ah
router.get('/', subjectController.getAllSubjects);        // Soo aqri dhamaan (500-ta halkan bey ka dhex dhacaysaa)
router.put('/:id', subjectController.updateSubject);      // Wax ka beddel
router.delete('/:id', subjectController.deleteSubject);   // Tirtir

// 2. Diiwaangelinta iyo Is-qorista
router.post('/', subjectController.createSubject);        // 👈 Halkan ayaan ka saarnay '/add' si uu foomka ugu dhowrto sxb!
router.post('/enroll', subjectController.enrollStudent);

// 3. In Arday Maado loo xiro (Assign Subject to Student)
router.post('/assign-to-student', async (req, res) => {
    try {
        const { studentId, subjectId } = req.body;
        const { Student, Subject } = require('../models');

        const student = await Student.findByPk(studentId);
        const subject = await Subject.findByPk(subjectId);

        if (!student || !subject) {
            return res.status(404).json({ message: "Ardayga ama Maadada lama helin sxb!" });
        }

        await student.addSubject(subject); 

        return res.status(200).json({ message: `Maadada ${subject.subjectName || subject.name} waxaa si guul ah loogu xiray ardayga ${student.firstName}` });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
});

module.exports = router;