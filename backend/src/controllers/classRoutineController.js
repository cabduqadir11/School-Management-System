// controllers/classRoutineController.js
// 🚀 SXB FIX: Halkaan waxaan ka soo wada marnay hal galka moodada si index.js u wada aqoonsado xiriirada dhan
const { ClassRoutine, Class, Subject } = require('../models'); 

// 1. Inaan abuurno jadwal xiisad cusub (Create Routine)
exports.createRoutine = async (req, res) => {
    try {
        const { classId, subjectId, dayOfWeek, startTime, endTime, periodNumber } = req.body;
        const existingClass = await Class.findByPk(classId);
        const existingSubject = await Subject.findByPk(subjectId);

        if (!existingClass || !existingSubject) {
            return res.status(404).json({ message: "Class-ka ama Maadada la doortay lama helin sxb!" });
        }

        const conflict = await ClassRoutine.findOne({
            where: { classId, dayOfWeek, startTime }
        });

        if (conflict) {
            return res.status(400).json({ message: "Class-kaan isla saacadaan iyo maalintaan xiisad kale ayaa u qoran sxb!" });
        }

        const newRoutine = await ClassRoutine.create({ classId, subjectId, dayOfWeek, startTime, endTime, periodNumber });
        res.status(201).json({ message: "Jadwalka xiisada waa la kaydiyay sxb!", data: newRoutine });
    } catch (error) {
        res.status(500).json({ message: "Cilad ayaa dhacday!", error: error.message });
    }
};

// 2. Inaan soo saarno dhammaan jadwalka oo dhammaystiran (Kani wuxuu u raddamaa Frontend-ka)
exports.getAllRoutines = async (req, res) => {
    try {
        const routines = await ClassRoutine.findAll({
            include: [
                { 
                    model: Class,
                    as: 'Class', // 🚀 SXB FIX: Waxaan la jaan-qaadsiinay models/index.js
                    attributes: ['className', 'shift', 'section']
                },
                { 
                    model: Subject,
                    as: 'Subject', // 🚀 SXB FIX: Waxaan la jaan-qaadsiinay models/index.js
                    attributes: ['subjectName', 'subjectCode']
                }
            ],
            order: [
                ['dayOfWeek', 'ASC'],
                ['startTime', 'ASC']
            ]
        });
        
        res.status(200).json(routines);
    } catch (error) {
        console.error("Ciladda halkan ka jirta saaxiib:", error.message);
        res.status(500).json({ message: "Cilad baa ka dhacday akhrinta jadwalka sxb!", error: error.message });
    }
};

// 3. Inaan soo saarno jadwalka xiisadaha ee Class gooni ah
exports.getClassRoutine = async (req, res) => {
    try {
        const { classId } = req.params;
        const routine = await ClassRoutine.findAll({
            where: { classId },
            include: [
                { model: Class, as: 'Class', attributes: ['className', 'shift', 'section'] },
                { model: Subject, as: 'Subject', attributes: ['subjectName', 'subjectCode'] }
            ]
        });
        res.status(200).json(routine);
    } catch (error) {
        res.status(500).json({ message: "Cilad ayaa dhacday!", error: error.message });
    }
};

// 4. Wax ka baddelka Jadwalka (Update Routine)
exports.updateRoutine = async (req, res) => {
    try {
        const { id } = req.params;
        const routine = await ClassRoutine.findByPk(id);
        if (!routine) {
            return res.status(404).json({ message: "Jadwalka la rabo in wax ka baddelo lama helin sxb!" });
        }
        await routine.update(req.body);
        res.status(200).json({ message: "Jadwalka waa la cusboonaysiiyay sxb!" });
    } catch (error) {
        res.status(500).json({ message: "Cilad ayaa dhacday marka la cusboonaysiinayay!", error: error.message });
    }
};

// 5. Tirtirista Jadwalka (Delete Routine)
exports.deleteRoutine = async (req, res) => {
    try {
        const { id } = req.params;
        const routine = await ClassRoutine.findByPk(id);
        if (!routine) {
            return res.status(404).json({ message: "Jadwalka la rabo in la tirtiro lama helin sxb!" });
        }
        await routine.destroy();
        res.status(200).json({ message: "Jadwalka xiisada waa la tirtiray sxb!" });
    } catch (error) {
        res.status(500).json({ message: "Cilad ayaa dhacday marka la tirtirayay!", error: error.message });
    }
};