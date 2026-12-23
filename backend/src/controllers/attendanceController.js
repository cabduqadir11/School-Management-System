const { Op } = require('sequelize');
const models = require('../models');
const Attendance = models.Attendance || require('../models/Attendance');
const Student = models.Student || require('../models/Student');
const Teacher = models.Teacher || require('../models/Teacher');
const Class = models.Class || require('../models/Class');
const ClassSubject = models.ClassSubject || require('../models/ClassSubject');

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

const ALLOWED_ATTENDANCE_ROLES = [
    'admin',
    'superadmin',
    'super_user',
    'director',
    'headteacher',
    'head teacher',
    'teacher',
    'finance'
];

const STAFF_ROLES = ['admin', 'superadmin', 'superuser', 'director', 'headteacher', 'finance'];

const normalizeRole = (r) =>
    String(r || '')
        .trim()
        .toLowerCase()
        .replace(/[\s_-]+/g, '');

const hasAllowedRole = (role) => {
    const norm = normalizeRole(role);
    return ALLOWED_ATTENDANCE_ROLES.some((allowed) => normalizeRole(allowed) === norm);
};

const isValidUUID = (val) =>
    typeof val === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        val.trim()
    );

const buildImageUrl = (rawPath) => {
    if (!rawPath) return null;
    const str = String(rawPath).trim();
    if (str.startsWith('http://') || str.startsWith('https://')) return str;
    if (str.startsWith('/uploads/')) return `${BACKEND_URL}${str}`;
    if (str.startsWith('uploads/')) return `${BACKEND_URL}/${str}`;
    const cleaned = str.startsWith('/') ? str : `/${str}`;
    return `${BACKEND_URL}/uploads${cleaned}`;
};

const hasModelAttr = (model, attrName) =>
    Boolean(
        model &&
            model.rawAttributes &&
            Object.prototype.hasOwnProperty.call(model.rawAttributes, attrName)
    );

const buildShiftCondition = (Model, cleanShift) => {
    if (!cleanShift || !hasModelAttr(Model, 'shift')) return null;

    const attrType = Model.rawAttributes.shift?.type?.key;
    if (attrType === 'ENUM') {
        return { shift: cleanShift };
    }

    return { shift: { [Op.iLike]: cleanShift } };
};

// Helper: ID-yada macallinka (token id + Teacher.id + Teacher.teacherID)
async function getTeacherCandidateIds(rawId) {
    const cleanId = String(rawId || '').trim();
    const candidates = new Set(cleanId ? [cleanId] : []);
    if (!cleanId || !Teacher) return [];

    try {
        const whereList = [];
        if (hasModelAttr(Teacher, 'teacherID')) {
            whereList.push({ teacherID: { [Op.iLike]: cleanId } });
        }
        if (hasModelAttr(Teacher, 'email') && cleanId.includes('@')) {
            whereList.push({ email: { [Op.iLike]: cleanId } });
        }
        if (hasModelAttr(Teacher, 'id') && /^\d+$/.test(cleanId)) {
            whereList.push({ id: Number(cleanId) });
        }

        if (whereList.length > 0) {
            const row = await Teacher.findOne({ where: { [Op.or]: whereList } });
            if (row) {
                if (row.id !== undefined && row.id !== null) candidates.add(String(row.id));
                if (row.teacherID) candidates.add(String(row.teacherID));
            }
        }
    } catch (_) {}

    return Array.from(candidates);
}

// Helper: Hubi haddii macallinka loo assign-gareeyay classId
async function isTeacherAssignedToClass(rawTeacherId, classId) {
    if (!classId) return false;
    const candidateIds = await getTeacherCandidateIds(rawTeacherId);
    if (candidateIds.length === 0) return false;

    const classIds = new Set();

    if (ClassSubject && hasModelAttr(ClassSubject, 'teacherId') && hasModelAttr(ClassSubject, 'classId')) {
        const rows = await ClassSubject.findAll({
            where: { teacherId: { [Op.in]: candidateIds } },
            attributes: ['classId']
        });
        rows.forEach((r) => r.classId && classIds.add(String(r.classId)));
    }

    if (Class) {
        const directCols = ['teacherId', 'teacherID', 'teacher_id'].filter((c) => hasModelAttr(Class, c));
        if (directCols.length > 0) {
            const directRows = await Class.findAll({
                where: { [Op.or]: directCols.map((c) => ({ [c]: { [Op.in]: candidateIds } })) },
                attributes: [hasModelAttr(Class, 'classId') ? 'classId' : 'id']
            });
            directRows.forEach((r) => {
                const val = r.classId ?? r.id;
                if (val) classIds.add(String(val));
            });
        }
    }

    return classIds.has(String(classId).trim());
}

// 1. Keen dadka la xaadirinayo
exports.getUsersForAttendance = async (req, res) => {
    try {
        const role = req.user?.role;
        const normRole = normalizeRole(role);
        const { classId, shift, attendanceType } = req.query;

        const targetType =
            attendanceType || (normRole === 'teacher' ? 'student' : 'teacher');

        const cleanShift = shift ? String(shift).trim() : '';

        if (targetType === 'teacher') {
            if (normRole === 'teacher') {
                return res.status(403).json({
                    success: false,
                    message: 'Macallinku ma xaadirin karo macallimiinta.'
                });
            }

            const conditions = [];
            if (hasModelAttr(Teacher, 'status')) {
                conditions.push({ [Op.or]: [{ status: 'Active' }, { status: null }] });
            }
            const shiftCond = buildShiftCondition(Teacher, cleanShift);
            if (shiftCond) conditions.push(shiftCond);

            const teacherAttrs = [
                'teacherID',
                'firstName',
                'lastName',
                'email',
                'image',
                'status'
            ].filter((col) => hasModelAttr(Teacher, col));

            const teachers = await Teacher.findAll({
                where: conditions.length > 0 ? { [Op.and]: conditions } : {},
                ...(teacherAttrs.length > 0 ? { attributes: teacherAttrs } : {})
            });

            const users = teachers.map((t) => {
                const plain = typeof t.get === 'function' ? t.get({ plain: true }) : t;
                const fullImageUrl = buildImageUrl(plain.image);

                return {
                    id: plain.teacherID || plain.id,
                    teacherID: plain.teacherID || plain.id,
                    firstName: plain.firstName,
                    lastName: plain.lastName,
                    email: plain.email,
                    image: fullImageUrl,
                    profileImage: fullImageUrl,
                    profilePic: fullImageUrl
                };
            });

            return res.status(200).json({ success: true, data: users });
        }

        if (targetType === 'student') {
            if (!classId || String(classId).trim() === '') {
                return res.status(400).json({
                    success: false,
                    message: 'Fadlan dooro fasalka aad rabto inaad xaadiriso sxb!'
                });
            }

            const cleanClassId = String(classId).trim();

            if (normRole === 'teacher') {
                const allowed = await isTeacherAssignedToClass(req.user.id, cleanClassId);
                if (!allowed) {
                    return res.status(403).json({
                        success: false,
                        message: 'Fasalkan laguma assign-garayn!'
                    });
                }
            }

            const conditions = [];
            if (hasModelAttr(Student, 'classId')) {
                conditions.push({ classId: cleanClassId });
            }
            if (hasModelAttr(Student, 'status')) {
                conditions.push({ [Op.or]: [{ status: 'Active' }, { status: null }] });
            }
            const shiftCond = buildShiftCondition(Student, cleanShift);
            if (shiftCond) conditions.push(shiftCond);

            const studentAttrs = [
                'studentId',
                'firstName',
                'lastName',
                'email',
                'shift',
                'status',
                'photo'
            ].filter((col) => hasModelAttr(Student, col));

            const students = await Student.findAll({
                where: conditions.length > 0 ? { [Op.and]: conditions } : {},
                ...(studentAttrs.length > 0 ? { attributes: studentAttrs } : {})
            });

            const users = students.map((s) => {
                const plain = typeof s.get === 'function' ? s.get({ plain: true }) : s;
                const fullImageUrl = buildImageUrl(plain.photo);

                return {
                    id: plain.studentId || plain.id,
                    _id: plain.studentId || plain.id,
                    studentId: plain.studentId || plain.id,
                    firstName: plain.firstName,
                    lastName: plain.lastName,
                    email: plain.email,
                    shift: plain.shift,
                    image: fullImageUrl,
                    photo: fullImageUrl,
                    profileImage: fullImageUrl,
                    profilePic: fullImageUrl
                };
            });

            return res.status(200).json({ success: true, data: users });
        }

        return res.status(400).json({
            success: false,
            message: 'Nooca xaadirada la codsaday ma saxna!'
        });
    } catch (error) {
        console.error('❌ CILADDA GET USERS:', error);
        return res.status(500).json({
            success: false,
            message: 'Cilad baa dhacday marka la keenayay liiska: ' + error.message
        });
    }
};

// 2. Kaydi Xaadirada (wuxuu aqbalayaa attendanceRecords ama records)
exports.saveAttendance = async (req, res) => {
    try {
        const { date, classId, shift, attendanceRecords, records, attendanceType } = req.body;
        const incomingRecords = Array.isArray(attendanceRecords)
            ? attendanceRecords
            : Array.isArray(records)
            ? records
            : [];

        const markedById = req.user?.id;
        const userRole = req.user?.role;
        const normRole = normalizeRole(userRole);

        if (!hasAllowedRole(userRole)) {
            return res.status(403).json({
                success: false,
                message: 'Ma lihid fasax aad ku kaydiso xaadirada!'
            });
        }

        const userType =
            attendanceType ||
            (STAFF_ROLES.includes(normRole) && normRole !== 'finance' ? 'teacher' : 'student');
        const targetDate = date || new Date().toISOString().split('T')[0];

        if (incomingRecords.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Xog xaadiri la'aan ah baa timid sxb!"
            });
        }

        const safeClassId =
            userType === 'student' && classId && isValidUUID(String(classId))
                ? String(classId).trim()
                : null;

        if (userType === 'student' && normRole === 'teacher') {
            if (!safeClassId) {
                return res.status(400).json({
                    success: false,
                    message: 'Fadlan dooro fasal sax ah!'
                });
            }
            const allowed = await isTeacherAssignedToClass(markedById, safeClassId);
            if (!allowed) {
                return res.status(403).json({
                    success: false,
                    message: 'Fasalkan laguma assign-garayn, mana u kaydin kartid xaadirin!'
                });
            }
        }

        const checkWhere = {
            date: targetDate,
            userType
        };

        if (userType === 'student' && safeClassId && hasModelAttr(Attendance, 'classId')) {
            checkWhere.classId = safeClassId;
        }

        const existingAttendanceCount = await Attendance.count({ where: checkWhere });

        if (existingAttendanceCount > 0) {
            return res.status(400).json({
                success: false,
                message:
                    'Xaadirada maanta ee fasalkan/noocan hore ayaa loo kaydiyay! Waxaad ka beddeli kartaa bogga Update-ka.'
            });
        }

        const recordsToCreate = incomingRecords
            .map((record) => {
                const rawUserId = record?.userId ?? record?.studentId ?? record?.teacherID ?? record?.id;
                if (!rawUserId) return null;

                const row = {
                    date: targetDate,
                    classId: safeClassId,
                    shift: shift || null,
                    userId: String(rawUserId).trim(),
                    userType,
                    status: record.status || 'Present',
                    reason: record.status === 'Absent' ? String(record.reason || '').trim() : ''
                };

                if (hasModelAttr(Attendance, 'markedById') && markedById) {
                    row.markedById = markedById;
                }

                return row;
            })
            .filter(Boolean);

        if (recordsToCreate.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Xog xaadiri la'aan ah baa timid sxb!"
            });
        }

        await Attendance.bulkCreate(recordsToCreate);

        return res.status(201).json({
            success: true,
            message: 'Xaadiradii si guul leh ayaa loo nidaamiyay!'
        });
    } catch (error) {
        console.error('❌ CILADDA SAVE ATTENDANCE:', error);
        return res.status(500).json({
            success: false,
            message: 'Cilad baa dhacday kaydinta xaadirada: ' + error.message
        });
    }
};

// 3. UPDATE: Beddel xaadirada
exports.updateAttendance = async (req, res) => {
    try {
        const role = req.user?.role;

        if (!hasAllowedRole(role)) {
            return res.status(403).json({
                success: false,
                message: 'Ummad wax beddeli karto ma ahid sxb!'
            });
        }

        const { id } = req.params;
        const { status, reason, date } = req.body;
        const targetDate = date || new Date().toISOString().split('T')[0];

        const currentRecord = await Attendance.findOne({
            where: {
                userId: String(id),
                date: targetDate
            }
        });

        if (!currentRecord) {
            return res.status(404).json({
                success: false,
                message: 'Xogta xaadirada ee qofkan maanta/taariikhdaas lama helin sxb!'
            });
        }

        if (normalizeRole(role) === 'teacher' && currentRecord.classId) {
            const allowed = await isTeacherAssignedToClass(req.user.id, currentRecord.classId);
            if (!allowed) {
                return res.status(403).json({
                    success: false,
                    message: 'Fasalkan laguma assign-garayn!'
                });
            }
        }

        currentRecord.status = status;
        currentRecord.reason = status === 'Absent' ? String(reason || '').trim() : '';
        await currentRecord.save();

        return res.status(200).json({
            success: true,
            message: 'Xaadiradii si guul leh ayaa loo cusbooneysiiyay!'
        });
    } catch (error) {
        console.error('❌ CILADDA UPDATE ATTENDANCE:', error);
        return res.status(500).json({
            success: false,
            message: 'Cilad baa dhacday inta lagu guda jiray cusbooneysiinta.'
        });
    }
};

// 4. HISTORY: Soo jiid xogta xaadirada
exports.getAttendanceHistory = async (req, res) => {
    try {
        const { date, classId, shift, attendanceType } = req.query;
        const normRole = normalizeRole(req.user?.role);
        const whereClause = {};

        if (date) whereClause.date = date;
        if (attendanceType) whereClause.userType = attendanceType;

        if (classId && attendanceType === 'student' && isValidUUID(String(classId))) {
            const cleanClassId = String(classId).trim();
            if (normRole === 'teacher') {
                const allowed = await isTeacherAssignedToClass(req.user.id, cleanClassId);
                if (!allowed) {
                    return res.status(403).json({
                        success: false,
                        message: 'Fasalkan laguma assign-garayn!'
                    });
                }
            }
            whereClause.classId = cleanClassId;
        }

        if (shift && attendanceType === 'teacher') {
            const shiftCond = buildShiftCondition(Attendance, String(shift).trim());
            if (shiftCond) Object.assign(whereClause, shiftCond);
        }

        const orderClause = hasModelAttr(Attendance, 'createdAt')
            ? [['createdAt', 'DESC']]
            : [['id', 'DESC']];

        const records = await Attendance.findAll({
            where: whereClause,
            order: orderClause
        });

        return res.status(200).json({
            success: true,
            count: records.length,
            data: records
        });
    } catch (error) {
        console.error('❌ CILADDA GET HISTORY:', error);
        return res.status(500).json({
            success: false,
            message: 'Cilad baa dhacday marka history-ga la soo jiidanayay: ' + error.message
        });
    }
};

// 5. DELETE: Tirtir xaadirada qof gaar ah
exports.deleteAttendance = async (req, res) => {
    try {
        const role = req.user?.role;

        if (!hasAllowedRole(role)) {
            return res.status(403).json({
                success: false,
                message: 'Ma lehid fasax aad ku tirtirto xaadirada!'
            });
        }

        await Attendance.destroy({ where: { id: req.params.id } });
        return res.status(200).json({
            success: true,
            message: 'Xogta xaadirada waa la tirtiray!'
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Cilad baa dhacday.'
        });
    }
};