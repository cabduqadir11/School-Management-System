// controllers/classScheduleController.js
const ClassSchedule = require('../models/ClassSchedule');
const Class = require('../models/Class');
const Subject = require('../models/Subject');
const Teacher = require('../models/Teacher');

// 1. In la keydiyo jadwal cusub (Create)
exports.createSchedule = async (req, res) => {
    try {
        const { classId, subjectId, teacherId, shift } = req.body;

        // 🛡️ KA HORTAGGA ISKU-DHACA: Hubi in macallinka uu xor yahay galinkaas
        const existingAssignment = await ClassSchedule.findOne({
            where: {
                teacherId: teacherId,
                shift: shift
            }
        });

        if (existingAssignment) {
            return res.status(400).json({ 
                message: "Cilad! Macallinkan galinkan uu horey fasal kale iyo maado kale uga diiwaangashnaa sxb." 
            });
        }

        const newSchedule = await ClassSchedule.create({
            classId,
            subjectId,
            teacherId,
            shift
        });

        res.status(201).json({ message: "Jadwalka waa la keydiyey si guul leh!", newSchedule });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// 2. In la soo wada aqriyo dhammaan jadwalka (Read All)
exports.getAllSchedules = async (req, res) => {
    try {
        const schedules = await ClassSchedule.findAll({
            include: [
                { model: Class, attributes: ['id', 'className'] },
                { model: Subject, attributes: ['id', 'subjectName'] },
                { model: Teacher, attributes: ['id', 'firstName', 'lastName'] }
            ]
        });
        res.status(200).json(schedules);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// 3. In la tirtiro jadwal (Delete)
exports.deleteSchedule = async (req, res) => {
    try {
        const { id } = req.params;
        await ClassSchedule.destroy({ where: { id } });
        res.status(200).json({ message: "Jadwalka waa la tirtiray!" });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};