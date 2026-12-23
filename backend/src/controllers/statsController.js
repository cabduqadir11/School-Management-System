const { Student, Teacher, Class, Subject } = require('../models');

exports.getStats = async (req, res) => {
    try {
        const studentCount = await Student.count();
        const teacherCount = await Teacher.count();
        const classCount = await Class.count();
        const subjectCount = await Subject.count(); // Tani ku dar

        res.json({
            students: studentCount,
            teachers: teacherCount,
            classes: classCount,
            subjects: subjectCount // Soo dir tirada maadooyinka
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};