const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const attendanceController = require('../controllers/attendanceController');
const models = require('../models');
const Class = models.Class || require('../models/Class');
const Student = models.Student || require('../models/Student');
const Teacher = models.Teacher || require('../models/Teacher');

// Hubi in path-kani waafaqo faylkaaga: ../middleware/auth ama ../middleware/authMiddleware
const { protect } = require('../middleware/auth');

const ALLOWED_ROLES = [
    'admin',
    'superadmin',
    'director',
    'headteacher',
    'teacher',
    'finance'
];

const STAFF_ROLES = ['admin', 'superadmin', 'director', 'headteacher', 'finance'];

const normalizeRole = (r) =>
    String(r || '')
        .trim()
        .toLowerCase()
        .replace(/[\s_-]+/g, '');

const getClassOrderColumn = () => {
    const attrs = Class?.rawAttributes || {};
    if (attrs.className) return 'className';
    if (attrs.name) return 'name';
    if (attrs.classId) return 'classId';
    return 'id';
};

const allowAttendanceRoles = (req, res, next) => {
    const normalizedRole = normalizeRole(req.user?.role);

    if (!normalizedRole) {
        return res.status(401).json({
            success: false,
            message: 'Doorka isticmaalaha lama aqoonsan (Unauthorized)!'
        });
    }

    if (!ALLOWED_ROLES.includes(normalizedRole)) {
        return res.status(403).json({
            success: false,
            message: `Doorkaaga (${req.user.role}) looma oggola inuu galo nidaamka xaadirinta!`
        });
    }

    return next();
};

// Helper: soo saar dhammaan ID-yada macallinka (teacherID iyo id)
async function getTeacherCandidateIds(rawId) {
    const cleanId = String(rawId || '').trim();
    const candidates = new Set(cleanId ? [cleanId] : []);
    if (!cleanId || !Teacher) return [];

    try {
        const whereList = [];
        if (Teacher.rawAttributes?.teacherID) {
            whereList.push({ teacherID: { [Op.iLike]: cleanId } });
        }
        if (Teacher.rawAttributes?.email && cleanId.includes('@')) {
            whereList.push({ email: { [Op.iLike]: cleanId } });
        }
        if (Teacher.rawAttributes?.id && /^\d+$/.test(cleanId)) {
            whereList.push({ id: Number(cleanId) });
        }

        if (whereList.length > 0) {
            const teacherRow = await Teacher.findOne({ where: { [Op.or]: whereList } });
            if (teacherRow) {
                if (teacherRow.id !== undefined && teacherRow.id !== null) {
                    candidates.add(String(teacherRow.id));
                }
                if (teacherRow.teacherID) {
                    candidates.add(String(teacherRow.teacherID));
                }
            }
        }
    } catch (err) {
        console.error('Teacher lookup fallback error:', err.message);
    }

    return Array.from(candidates);
}

// Helper: keen dhammaan fasallada loo assign-gareeyay macallinka (Class + Assign Subject/Schedule tables)
async function getAssignedClassesForTeacher(rawTeacherId) {
    const candidateIds = await getTeacherCandidateIds(rawTeacherId);
    if (candidateIds.length === 0) return [];

    const classMap = new Map();
    const classOrderCol = getClassOrderColumn();

    // 1. Direct columns on Class model
    const classAttrs = Class.rawAttributes || {};
    const directCols = ['teacherId', 'teacherID', 'teacher_id', 'assignedTeacherId'].filter(
        (col) => classAttrs[col]
    );

    if (directCols.length > 0) {
        const directClasses = await Class.findAll({
            where: {
                [Op.or]: directCols.map((col) => ({ [col]: { [Op.in]: candidateIds } }))
            },
            order: [[classOrderCol, 'ASC']]
        });
        directClasses.forEach((cls) => {
            classMap.set(String(cls.id ?? cls.classId), cls);
        });
    }

    // 2. Assign Subject / ClassSubject / Schedule / Routine models
    const linkModelCandidates = [
        models.ClassSubject,
        models.ClassSubjects,
        models.AssignSubject,
        models.AssignedSubject,
        models.ClassSchedule,
        models.ClassRoutine,
        models.TeacherClass
    ].filter(Boolean);

    const linkedClassIds = new Set();

    for (const LinkModel of linkModelCandidates) {
        const attrs = LinkModel.rawAttributes || {};
        const teacherCols = ['teacherId', 'teacherID', 'teacher_id', 'assignedTeacherId'].filter(
            (col) => attrs[col]
        );
        const classCol = ['classId', 'classID', 'class_id'].find((col) => attrs[col]);

        if (!teacherCols.length || !classCol) continue;

        try {
            const rows = await LinkModel.findAll({
                where: {
                    [Op.or]: teacherCols.map((col) => ({ [col]: { [Op.in]: candidateIds } }))
                },
                attributes: [classCol]
            });

            rows.forEach((row) => {
                const val = row[classCol];
                if (val !== undefined && val !== null && String(val).trim() !== '') {
                    linkedClassIds.add(val);
                }
            });
        } catch (err) {
            console.error(`Link model query skipped (${LinkModel.name}):`, err.message);
        }
    }

    if (linkedClassIds.size > 0) {
        const classPk = classAttrs.id ? 'id' : classAttrs.classId ? 'classId' : 'id';
        const linkedClasses = await Class.findAll({
            where: { [classPk]: { [Op.in]: Array.from(linkedClassIds) } },
            order: [[classOrderCol, 'ASC']]
        });
        linkedClasses.forEach((cls) => {
            classMap.set(String(cls.id ?? cls.classId), cls);
        });
    }

    console.log('📌 MY-CLASSES DEBUG:', {
        jwtId: rawTeacherId,
        candidateIds,
        linkedClassIds: Array.from(linkedClassIds),
        totalClasses: classMap.size
    });

    return Array.from(classMap.values());
}

// Dhammaan routes-ka xaadirinta waxay u baahan yihiin token + role check
router.use(protect, allowAttendanceRoles);

// 0a. Fasallada loo assign-gareeyay macallinka (ama dhammaan haddii uu yahay Admin/Staff)
router.get('/my-classes', async (req, res) => {
    try {
        const role = normalizeRole(req.user?.role);
        const classOrderCol = getClassOrderColumn();

        if (STAFF_ROLES.includes(role)) {
            const allClasses = await Class.findAll({ order: [[classOrderCol, 'ASC']] });
            return res.status(200).json({ success: true, data: allClasses });
        }

        if (role !== 'teacher') {
            return res.status(403).json({ success: false, message: 'Fasax uma lihid xaadirinta.' });
        }

        const classes = await getAssignedClassesForTeacher(req.user.id);
        return res.status(200).json({ success: true, data: classes });
    } catch (error) {
        console.error('my-classes error:', error);
        return res.status(500).json({ success: false, message: 'Cilad baa dhacday soo rarista fasallada.' });
    }
});

// 0b. Ardayda hal fasal oo keliya (hubinaya in macallinku fasalkan leeyahay)
router.get('/class/:classId/students', async (req, res) => {
    try {
        const { classId } = req.params;
        const role = normalizeRole(req.user?.role);

        if (role === 'teacher') {
            const assignedClasses = await getAssignedClassesForTeacher(req.user.id);
            const isAssigned = assignedClasses.some(
                (cls) => String(cls.id ?? cls.classId) === String(classId)
            );

            if (!isAssigned) {
                return res.status(403).json({
                    success: false,
                    message: 'Fasalkan laguma assign-garayn!'
                });
            }
        }

        const studentAttrs = Student.rawAttributes || {};
        const classFk = studentAttrs.classId ? 'classId' : studentAttrs.class_id ? 'class_id' : 'classId';
        const desiredCols = ['studentId', 'firstName', 'lastName', 'gender', 'photo', 'status'].filter(
            (col) => studentAttrs[col]
        );

        const students = await Student.findAll({
            where: { [classFk]: classId },
            ...(desiredCols.length ? { attributes: desiredCols } : {}),
            order: studentAttrs.firstName ? [['firstName', 'ASC']] : undefined
        });

        return res.status(200).json({ success: true, data: students });
    } catch (error) {
        console.error('class students error:', error);
        return res.status(500).json({ success: false, message: 'Cilad soo rarista ardayda fasalka.' });
    }
});

// 1. Keenista dadka la xaadirinayo
router.get('/users', attendanceController.getUsersForAttendance);

// 2. Kaydinta xaadirada (Bulk Save)
router.post('/save', attendanceController.saveAttendance);

// 3. History-ga xaadirinta
router.get('/history', attendanceController.getAttendanceHistory);

// 4. UPDATE: Wax ka beddelka xaadirada qof gaar ah
router.put('/update/:id', attendanceController.updateAttendance);

// 5. DELETE: Tirtirista xaadirada qof gaar ah
router.delete('/delete/:id', attendanceController.deleteAttendance);

module.exports = router;