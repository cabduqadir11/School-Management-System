const { Op } = require('sequelize');
const { ClassSubject, Class, Subject, Teacher } = require('../models');

const normalizeRole = (r) =>
    String(r || '')
        .trim()
        .toLowerCase()
        .replace(/[\s_-]+/g, '');

const STAFF_ROLES = ['admin', 'superadmin', 'director', 'headteacher', 'finance'];

const getClassPk = () => {
    const attrs = Class?.rawAttributes || {};
    if (attrs.classId) return 'classId';
    if (attrs.id) return 'id';
    return 'classId';
};

// 0. MY CLASSES (Macallinka: kaliya fasallada loogu assign-gareeyay ClassSubject | Staff: dhammaan)
exports.getMyClasses = async (req, res) => {
    try {
        const role = normalizeRole(req.user?.role);
        const classPk = getClassPk();
        const classNameCol = Class?.rawAttributes?.className ? 'className' : 'name';

        if (STAFF_ROLES.includes(role)) {
            const allClasses = await Class.findAll({
                order: [[classNameCol, 'ASC']]
            });
            return res.status(200).json({ success: true, data: allClasses });
        }

        if (role !== 'teacher') {
            return res.status(403).json({
                success: false,
                message: 'Fasax uma lihid aragtida fasallada.'
            });
        }

        const rawId = String(req.user?.id || '').trim();
        const candidateIds = new Set(rawId ? [rawId] : []);

        // Ku dar Teacher.id iyo Teacher.teacherID si ay u midoobaan
        if (rawId && Teacher) {
            const whereList = [];
            if (Teacher.rawAttributes?.teacherID) {
                whereList.push({ teacherID: { [Op.iLike]: rawId } });
            }
            if (Teacher.rawAttributes?.id && /^\d+$/.test(rawId)) {
                whereList.push({ id: Number(rawId) });
            }
            if (whereList.length > 0) {
                const teacherRow = await Teacher.findOne({ where: { [Op.or]: whereList } });
                if (teacherRow) {
                    if (teacherRow.id !== undefined && teacherRow.id !== null) {
                        candidateIds.add(String(teacherRow.id));
                    }
                    if (teacherRow.teacherID) {
                        candidateIds.add(String(teacherRow.teacherID));
                    }
                }
            }
        }

        const assignments = await ClassSubject.findAll({
            where: {
                teacherId: { [Op.in]: Array.from(candidateIds) }
            },
            attributes: ['classId', 'shift', 'section']
        });

        const classIds = [...new Set(assignments.map((a) => a.classId).filter(Boolean))];
        if (classIds.length === 0) {
            return res.status(200).json({ success: true, data: [] });
        }

        const classes = await Class.findAll({
            where: { [classPk]: { [Op.in]: classIds } },
            order: [[classNameCol, 'ASC']]
        });

        // Ku dar shift/section haddii uu ka maqan yahay Class
        const metaByClass = new Map();
        assignments.forEach((a) => {
            if (!metaByClass.has(String(a.classId))) {
                metaByClass.set(String(a.classId), { shift: a.shift, section: a.section });
            }
        });

        const enriched = classes.map((c) => {
            const plain = c.toJSON ? c.toJSON() : c;
            const cid = plain[classPk] ?? plain.id;
            const meta = metaByClass.get(String(cid)) || {};
            return {
                ...plain,
                id: cid,
                classId: plain.classId ?? cid,
                name: plain.className || plain.name || `Class ${cid}`,
                shift: plain.shift || meta.shift || '',
                section: plain.section || meta.section || ''
            };
        });

        return res.status(200).json({ success: true, data: enriched });
    } catch (error) {
        console.error('❌ ERROR GET MY CLASSES:', error);
        return res.status(500).json({ success: false, message: error.message });
    }
};

// 1. CREATE: Sameynta Assignment Cusub
exports.assignSubject = async (req, res) => {
    try {
        const { classId, subjectId, teacherId, shift, section, roomNumber, academicYear } = req.body;

        const newAssignment = await ClassSubject.create({
            classId,
            subjectId,
            teacherId,
            shift,
            section,
            roomNumber,
            academicYear
        });

        return res.status(201).json({
            success: true,
            message: "Si guul leh ayaa loo xilsaaray maadada sxb! 🎉",
            data: newAssignment
        });
    } catch (error) {
        console.log("❌ ERROR-KA CUSUB EE BACKEND-KA:", error);
        return res.status(500).json({ success: false, message: error.message });
    }
};

// 2. GET BY CLASS
exports.getSubjectsByClass = async (req, res) => {
    try {
        const { classId } = req.params;
        const assigned = await ClassSubject.findAll({
            where: { classId },
            include: [
                { model: Class, as: 'Class', attributes: ['className'] },
                { model: Subject, as: 'Subject', attributes: ['subjectName'] },
                { model: Teacher, as: 'Teacher', attributes: ['firstName', 'lastName'] }
            ]
        });
        return res.status(200).json({ success: true, data: assigned });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// 3. READ (GET ALL)
exports.getAllClassSubjects = async (req, res) => {
    try {
        const assigned = await ClassSubject.findAll({
            include: [
                { model: Class, as: 'Class', attributes: ['className'] },
                { model: Subject, as: 'Subject', attributes: ['subjectName'] },
                { model: Teacher, as: 'Teacher', attributes: ['firstName', 'lastName'] }
            ]
        });
        return res.status(200).json({ success: true, data: assigned });
    } catch (error) {
        console.log("❌ ERROR GET ALL CLASS SUBJECTS:", error.message);
        return res.status(500).json({ success: false, message: error.message });
    }
};

// 4. UPDATE: Wax ka beddelka Xilsaarista Maaddada
exports.updateClassSubject = async (req, res) => {
    const assignId = req.params.id;
    const { classId, subjectId, teacherId, shift, section, roomNumber, academicYear } = req.body;

    try {
        await ClassSubject.update(
            { classId, subjectId, teacherId, shift, section, roomNumber, academicYear },
            { where: { classSubjectId: assignId } }
        );

        return res.status(200).json({
            success: true,
            message: "Xogta xilsaarista si guul leh ayaa loo update-gareeyay sxb! 🔄"
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// 5. DELETE: Tirtirista Xilsaarista Maaddada
exports.deleteClassSubject = async (req, res) => {
    const assignId = req.params.id;

    try {
        await ClassSubject.destroy({
            where: { classSubjectId: assignId }
        });

        return res.status(200).json({
            success: true,
            message: "Xilsaaristii maadada si nadiif ah ayaa loo tirtiray! 🗑️"
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};