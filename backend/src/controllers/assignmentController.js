const { Assignment, ClassSubject, Class, Subject, Teacher } = require('../models'); 

// 1. ➕ CREATE Assignment
exports.createAssignment = async (req, res) => {
    const { title, description, classSubjectId, dueDate, maxPoints } = req.body;

    if (!title || !classSubjectId || !dueDate) {
        return res.status(400).json({ success: false, message: "Fadlan buuxi khaanadaha muhiimka ah!" });
    }

    try {
        const newAssignment = await Assignment.create({
            title,
            description,
            classSubjectId,
            dueDate,
            // Haddii foomka laga soo tago maran, ebar (0) ka dhig sxb sidii aad rabtay
            maxPoints: maxPoints === '' || maxPoints === undefined ? 0 : Number(maxPoints)
        });
        return res.status(201).json({ success: true, data: newAssignment });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// 2. 📋 READ ALL ASSIGNMENTS
exports.getAllAssignments = async (req, res) => {
    try {
        const assignments = await Assignment.findAll({
            include: [
                {
                    model: ClassSubject,
                    as: 'ClassSubject',
                    include: [
                        { model: Class, as: 'Class', attributes: ['className'] },
                        { model: Subject, as: 'Subject', attributes: ['subjectName'] },
                        { model: Teacher, as: 'Teacher', attributes: ['name', 'firstName'] }
                    ]
                }
            ],
            order: [['createdAt', 'DESC']]
        });
        return res.status(200).json({ success: true, data: assignments });
    } catch (error) {
        // Fallback nadiif ah haddii xiriirka la waayo, si uusan frontend-ku u dhiman
        const fallback = await Assignment.findAll({ order: [['createdAt', 'DESC']] });
        return res.status(200).json({ success: true, data: fallback });
    }
};

// 3. 🔄 UPDATE Assignment
exports.updateAssignment = async (req, res) => {
    const assignmentId = req.params.id; 
    const { title, description, classSubjectId, dueDate, maxPoints } = req.body;

    try {
        await Assignment.update(
            { 
                title, 
                description, 
                classSubjectId, 
                dueDate, 
                maxPoints: maxPoints === '' || maxPoints === undefined ? 0 : Number(maxPoints)
            },
            { where: { assignmentId } }
        );
        return res.status(200).json({ success: true, message: "La update gareeyay sxb!" });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// 4. 🗑️ DELETE Assignment
exports.deleteAssignment = async (req, res) => {
    const assignmentId = req.params.id;
    try {
        await Assignment.destroy({ where: { assignmentId } });
        return res.status(200).json({ success: true, message: "La tirtiray!" });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};