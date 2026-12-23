const { Op } = require('sequelize');
const db = require('../models');

const resolveModel = (dbKey, filePath) => {
    if (db && db[dbKey] && typeof db[dbKey].findOne === 'function') {
        return db[dbKey];
    }
    try {
        const mod = require(filePath);
        if (mod && typeof mod.findOne === 'function') {
            return mod;
        }
        if (mod && typeof mod === 'function' && db && db.sequelize) {
            return mod(db.sequelize, db.Sequelize?.DataTypes || require('sequelize').DataTypes);
        }
        if (mod && mod[dbKey] && typeof mod[dbKey].findOne === 'function') {
            return mod[dbKey];
        }
    } catch (e) {
        return null;
    }
    return null;
};

const Student = resolveModel('Student', '../models/Student');
const ClassModel = resolveModel('Class', '../models/Class');
const SubjectModel = resolveModel('Subject', '../models/Subject');
const ClassSubjectModel = resolveModel('ClassSubject', '../models/ClassSubject');
const StudentSubjectsModel = resolveModel('StudentSubjects', '../models/StudentSubjects');
const AttendanceModel = resolveModel('Attendance', '../models/Attendance');
const MarkModel = resolveModel('Mark', '../models/mark');
const GradeModel = resolveModel('Grade', '../models/Grade');

const hasAttr = (model, attrName) => Boolean(model && model.rawAttributes && model.rawAttributes[attrName]);

exports.getStudentDashboard = async (req, res) => {
    try {
        if (!Student || typeof Student.findOne !== 'function') {
            return res.status(500).json({
                success: false,
                message: "Student model lama helin!"
            });
        }

        const rawId = String(req.params.id || '').trim();
        if (!rawId) {
            return res.status(400).json({
                success: false,
                message: "Fadlan soo gudbi ID-ga ardayga!"
            });
        }

        const isNumericId = /^\d+$/.test(rawId);
        const studentOr = [];
        if (hasAttr(Student, 'studentId')) studentOr.push({ studentId: rawId });
        if (isNumericId && hasAttr(Student, 'id')) studentOr.push({ id: Number(rawId) });

        const student = await Student.findOne({
            where: studentOr.length > 1 ? { [Op.or]: studentOr } : studentOr[0],
            attributes: { exclude: ['password', 'passwordHash'] }
        });

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Ardayga xogtiisa lama helin!"
            });
        }

        const studentData = typeof student.toJSON === 'function' ? student.toJSON() : { ...student };
        const lookupStudentId = String(studentData.studentId || rawId).trim();
        const classVal = studentData.classId || studentData.ClassId || null;

        // 1. Xogta Fasalka (Class)
        let classInfo = null;
        if (ClassModel && classVal) {
            try {
                if (isNaN(Number(classVal)) && hasAttr(ClassModel, 'className')) {
                    classInfo = await ClassModel.findOne({ where: { className: classVal } });
                }
                if (!classInfo && typeof ClassModel.findByPk === 'function') {
                    classInfo = await ClassModel.findByPk(classVal);
                }
                if (!classInfo && hasAttr(ClassModel, 'classId')) {
                    classInfo = await ClassModel.findOne({ where: { classId: classVal } });
                }
            } catch (e) {
                classInfo = null;
            }
        }

        const classData = classInfo
            ? (typeof classInfo.toJSON === 'function' ? classInfo.toJSON() : classInfo)
            : null;
        const possibleClassIds = [...new Set([classVal, classData?.id, classData?.classId].filter(Boolean))];

        // 2. Maaddooyinka Ardayga
        let subjects = [];
        if (StudentSubjectsModel) {
            try {
                const subOr = [];
                if (hasAttr(StudentSubjectsModel, 'studentId')) subOr.push({ studentId: lookupStudentId });
                if (studentData.id && hasAttr(StudentSubjectsModel, 'studentId')) {
                    subOr.push({ studentId: String(studentData.id) });
                }
                if (studentData.id && hasAttr(StudentSubjectsModel, 'StudentId')) {
                    subOr.push({ StudentId: studentData.id });
                }

                if (subOr.length > 0) {
                    const stSubs = await StudentSubjectsModel.findAll({
                        where: subOr.length > 1 ? { [Op.or]: subOr } : subOr[0]
                    });
                    const stSubRows = stSubs.map((r) => (typeof r.toJSON === 'function' ? r.toJSON() : r));
                    const subIds = [...new Set(stSubRows.map((r) => r.subjectId || r.SubjectId || r.subject_id).filter(Boolean))];

                    if (SubjectModel && subIds.length > 0) {
                        const subRows = await SubjectModel.findAll({ where: { id: { [Op.in]: subIds } } });
                        subjects = subRows.map((s) => (typeof s.toJSON === 'function' ? s.toJSON() : s));
                    } else if (stSubRows.length > 0) {
                        subjects = stSubRows;
                    }
                }
            } catch (e) {
                subjects = [];
            }
        }

        if (subjects.length === 0 && ClassSubjectModel && hasAttr(ClassSubjectModel, 'classId') && possibleClassIds.length > 0) {
            try {
                const classSubs = await ClassSubjectModel.findAll({
                    where: { classId: { [Op.in]: possibleClassIds } }
                });
                const rows = classSubs.map((r) => (typeof r.toJSON === 'function' ? r.toJSON() : r));
                const subjectIds = [...new Set(rows.map((r) => r.subjectId || r.SubjectId || r.subject_id).filter(Boolean))];

                if (SubjectModel && subjectIds.length > 0) {
                    const subRows = await SubjectModel.findAll({
                        where: { id: { [Op.in]: subjectIds } }
                    });
                    subjects = subRows.map((s) => (typeof s.toJSON === 'function' ? s.toJSON() : s));
                } else {
                    subjects = rows;
                }
            } catch (e) {
                subjects = [];
            }
        }

        if (subjects.length === 0 && SubjectModel) {
            try {
                if (hasAttr(SubjectModel, 'classId') && possibleClassIds.length > 0) {
                    const subRows = await SubjectModel.findAll({
                        where: { classId: { [Op.in]: possibleClassIds } }
                    });
                    subjects = subRows.map((s) => (typeof s.toJSON === 'function' ? s.toJSON() : s));
                }
                if (subjects.length === 0) {
                    const allSubs = await SubjectModel.findAll({ limit: 30 });
                    subjects = allSubs.map((s) => (typeof s.toJSON === 'function' ? s.toJSON() : s));
                }
            } catch (e) {
                subjects = [];
            }
        }

        // 3. Xaadiriska Ardayga (Attendance.js -> userId & userType = 'student')
        let attendance = [];
        if (AttendanceModel) {
            try {
                const idCandidates = [...new Set([
                    lookupStudentId,
                    rawId,
                    studentData.id ? String(studentData.id) : null
                ].filter(Boolean))];

                const whereClause = {};
                if (hasAttr(AttendanceModel, 'userId')) {
                    whereClause.userId = idCandidates.length > 1 ? { [Op.in]: idCandidates } : idCandidates[0];
                } else if (hasAttr(AttendanceModel, 'studentId')) {
                    whereClause.studentId = idCandidates.length > 1 ? { [Op.in]: idCandidates } : idCandidates[0];
                }

                if (hasAttr(AttendanceModel, 'userType')) {
                    whereClause.userType = 'student';
                }

                const queryOpts = {
                    where: whereClause,
                    limit: 60
                };

                if (hasAttr(AttendanceModel, 'date')) {
                    queryOpts.order = [['date', 'DESC'], ['id', 'DESC']];
                } else if (hasAttr(AttendanceModel, 'createdAt')) {
                    queryOpts.order = [['createdAt', 'DESC']];
                }

                const attRows = await AttendanceModel.findAll(queryOpts);
                attendance = attRows.map((a) => (typeof a.toJSON === 'function' ? a.toJSON() : a));
            } catch (e) {
                console.error("❌ Attendance fetch error:", e.message);
                attendance = [];
            }
        }

        // 4. Natiijooyinka / Marks & Grades
        let results = [];
        const ScoreModel = MarkModel || GradeModel;
        if (ScoreModel) {
            try {
                const scoreOr = [];
                if (hasAttr(ScoreModel, 'studentId')) scoreOr.push({ studentId: lookupStudentId });
                if (hasAttr(ScoreModel, 'student_id')) scoreOr.push({ student_id: lookupStudentId });
                if (studentData.id && hasAttr(ScoreModel, 'studentId')) {
                    scoreOr.push({ studentId: String(studentData.id) });
                }
                if (studentData.id && hasAttr(ScoreModel, 'StudentId')) {
                    scoreOr.push({ StudentId: studentData.id });
                }

                if (scoreOr.length > 0) {
                    const queryOpts = {
                        where: scoreOr.length > 1 ? { [Op.or]: scoreOr } : scoreOr[0],
                        limit: 50
                    };
                    if (hasAttr(ScoreModel, 'createdAt')) {
                        queryOpts.order = [['createdAt', 'DESC']];
                    }
                    const scoreRows = await ScoreModel.findAll(queryOpts);
                    results = scoreRows.map((m) => (typeof m.toJSON === 'function' ? m.toJSON() : m));
                }
            } catch (e) {
                results = [];
            }
        }

        const totalAttendance = attendance.length;
        const presentCount = attendance.filter((a) => {
            const st = String(a.status || a.state || '').toLowerCase();
            return st === 'present' || st === 'jooga' || st === 'p';
        }).length;
        const attendancePercentage =
            totalAttendance > 0 ? Math.round((presentCount / totalAttendance) * 100) : 0;

        return res.status(200).json({
            success: true,
            student: {
                ...studentData,
                classInfo: classData
            },
            stats: {
                subjectsCount: subjects.length,
                attendanceCount: totalAttendance,
                presentCount,
                attendancePercentage,
                resultsCount: results.length
            },
            subjects,
            attendance,
            results
        });
    } catch (error) {
        console.error("❌ StudentDashboardContrroller Error:", error);
        return res.status(500).json({
            success: false,
            message: "Cilad baa dhacday marka la soo rarayo xogta dashboard-ka ardayga."
        });
    }
};