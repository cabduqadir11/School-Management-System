const jwt = require('jsonwebtoken');
const SchoolUser = require('../models/SchoolUser');
const Student = require('../models/Student');
const Parent = require('../models/Parent');
const Teacher = require('../models/Teacher');

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const normalizeRole = (r) =>
    String(r || '')
        .trim()
        .toLowerCase()
        .replace(/[\s_-]+/g, '');

const findAccountByDecodedId = async (Model, decodedId, codeFields = []) => {
    if (!Model || decodedId === undefined || decodedId === null) return null;

    const idStr = String(decodedId).trim();
    const pkAttr = Model.rawAttributes?.[Model.primaryKeyAttribute];
    const isUuidPk = pkAttr?.type?.key === 'UUID';

    // 1. Kaliya wac findByPk haddii uu yahay UUID sax ah ama uusan ahayn UUID column
    if (!isUuidPk || uuidRegex.test(idStr)) {
        try {
            const account = await Model.findByPk(decodedId);
            if (account) return account;
        } catch (_) {
            // U gudub baaritaanka code/field-ka kale
        }
    }

    // 2. Ka raadi code/ID fields (sida teacherID, studentId, schoolId)
    for (const field of codeFields) {
        if (Model.rawAttributes?.[field]) {
            const account = await Model.findOne({ where: { [field]: idStr } });
            if (account) return account;
        }
    }

    return null;
};

// 1. PROTECT MIDDLEWARE
const protect = async (req, res, next) => {
    try {
        let token;

        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
            token = req.headers.authorization.split(' ')[1].trim();
        }

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Fadlan marka hore nidaamka soo gal, Token baa ka maqan codsigaaga sxb!"
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET || 'FURE_REER_SCHOOL_SECRET_2026'
        );

        const userRole = normalizeRole(decoded.role);
        const lookupId = decoded.id || decoded.userId || decoded.studentId || decoded.teacherID;

        let currentUser = null;

        if (userRole === 'student') {
            currentUser = await findAccountByDecodedId(Student, lookupId, ['studentId', 'studentID']);
        } else if (userRole === 'parent') {
            currentUser = await findAccountByDecodedId(Parent, lookupId, ['phone']);
        } else if (userRole === 'teacher') {
            currentUser = await findAccountByDecodedId(Teacher, lookupId, ['teacherID', 'email']);
            if (!currentUser) {
                currentUser = await findAccountByDecodedId(SchoolUser, lookupId, ['schoolId', 'email']);
            }
        } else {
            currentUser = await findAccountByDecodedId(SchoolUser, lookupId, ['schoolId', 'email']);
        }

        if (!currentUser) {
            return res.status(401).json({
                success: false,
                message: "Koontada la xiriirta token-kan mar dambe kuma jirto nidaamka sxb!"
            });
        }

        if (String(currentUser.status || '').toLowerCase() === 'inactive') {
            return res.status(403).json({
                success: false,
                message: "Koontadaada waa la joojiyay, fadlan la xiriir Admin-ka!"
            });
        }

        req.user = {
            id: currentUser.teacherID || currentUser.id || currentUser.studentId,
            role: userRole,
            rawUser: currentUser
        };

        return next();
    } catch (error) {
        console.error("JWT Verification Error:", error.message);

        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: "Session-kaagii waa dhacay, fadlan dib u soo login samee sxb!"
            });
        }

        return res.status(401).json({
            success: false,
            message: "Token-kaaga waa khalad ama wuu dhacay sxb!"
        });
    }
};

// 2. AUTHORIZE MIDDLEWARE (Case-insensitive)
const authorize = (...allowedRoles) => {
    const normalizedAllowed = allowedRoles.map(normalizeRole);

    return (req, res, next) => {
        const currentRole = normalizeRole(req.user?.role);

        if (!req.user || !normalizedAllowed.includes(currentRole)) {
            return res.status(403).json({
                success: false,
                message: `Lama ogola: Role-kaaga (${req.user ? req.user.role : 'GUEST'}) uma laha fasax noocan ah!`
            });
        }

        return next();
    };
};

module.exports = { protect, authorize, authorizeRoles: authorize };