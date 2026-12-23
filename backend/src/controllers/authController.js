const SchoolUser = require('../models/SchoolUser');
const Student = require('../models/Student');
const Parent = require('../models/Parent');
const Teacher = require('../models/Teacher');
const { Op } = require('sequelize');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const normalizeRoleKey = (r) =>
    String(r || '')
        .trim()
        .toLowerCase()
        .replace(/[\s_-]+/g, '');

const getTokenExpiryByRole = (rawRole) => {
    const roleKey = normalizeRoleKey(rawRole);

    if (roleKey === 'admin' || roleKey === 'superadmin' || roleKey === 'superuser') {
        return '100y'; // Admin ma xirmo (100 sano)
    }
    if (roleKey === 'teacher') {
        return '1h'; // Macallinka: 1 saacad (sida aad rabto)
    }
    if (
        roleKey === 'director' ||
        roleKey === 'headteacher' ||
        roleKey === 'finance'
    ) {
        return '2h'; // Director, Head Teacher, Finance: 2 saacadood
    }

    return '2h';
};

// 1. GET ALL USERS
exports.getAllUsers = async (req, res) => {
    try {
        const users = await SchoolUser.findAll({
            attributes: { exclude: ['password'] },
            order: [['createdAt', 'DESC']]
        });
        return res.status(200).json({ success: true, data: users });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Cilad baa dhacday marka la keenayay dadka." });
    }
};

// 2. CREATE NEW USER / STAFF
exports.createUser = async (req, res) => {
    try {
        const { firstName, middleName, lastName, email, password, role } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: "Fadlan buuxi email-ka iyo password-ka!" });
        }

        const cleanEmail = email.toLowerCase().trim();
        const userExists = await SchoolUser.findOne({ where: { email: { [Op.iLike]: cleanEmail } } });
        if (userExists) {
            return res.status(400).json({ success: false, message: "Gmail-kaan horey ayaa loo diiwaangeliyay sxb!" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const imagePath = req.file ? `uploads/${req.file.filename}` : '';

        await SchoolUser.create({
            firstName,
            middleName,
            lastName,
            email: cleanEmail,
            password: hashedPassword,
            role,
            status: 'Active',
            profileImage: imagePath
        });

        return res.status(201).json({ success: true, message: "Koontada si guul leh ayaa loogu keydiyay!" });
    } catch (error) {
        console.error("Create User Error:", error);
        return res.status(500).json({ success: false, message: "Cilad baa dhacday diiwaangelinta." });
    }
};

// 3. BULK ACTIVATE
exports.bulkActivate = async (req, res) => {
    try {
        const { userIds, role } = req.body;

        if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
            return res.status(400).json({ success: false, message: "Fadlan soo dooro ugu yaraan hal qof sxb!" });
        }

        await SchoolUser.update(
            { status: 'Active' },
            {
                where: {
                    id: { [Op.in]: userIds },
                    role: role
                }
            }
        );

        return res.status(200).json({ success: true, message: "Dhammaan dadkii aad dooratay waa la firfircoonaysiiyay!" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Cilad bulk activation-ka ah." });
    }
};

// 4. TOGGLE STATUS
exports.toggleStatus = async (req, res) => {
    try {
        const { status } = req.body;
        await SchoolUser.update({ status }, { where: { id: req.params.id } });
        return res.status(200).json({ success: true, message: "Status-ka waa la baddalay!" });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Cilad baddalida status-ka." });
    }
};

// 5. UPDATE USER
exports.updateUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        const updateData = {};

        if (email) updateData.email = email.toLowerCase().trim();

        if (password && password.trim() !== "") {
            const salt = await bcrypt.genSalt(10);
            updateData.password = await bcrypt.hash(password, salt);
        }

        await SchoolUser.update(updateData, { where: { id: req.params.id } });
        return res.status(200).json({ success: true, message: "Xogta koontada waa la cusbooneysiiyay!" });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Cilad cusbooneysiinta ah." });
    }
};

// 6. DELETE USER
exports.deleteUser = async (req, res) => {
    try {
        await SchoolUser.destroy({ where: { id: req.params.id } });
        return res.status(200).json({ success: true, message: "Koontada waa la tirtiray!" });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Cilad tirtirista ah." });
    }
};

// 7. MULTI-ROLE USER LOGIN (SMART AUTO-MATCH & BCRYPT SAFE)
exports.loginUser = async (req, res) => {
    try {
        console.log('🔥 HIT loginUser IN authController:', {
            role: req.body.role,
            identifier: req.body.identifier || req.body.email
        });

        const identifier = req.body.identifier || req.body.email;
        const { password, role } = req.body;

        if (!identifier || !password) {
            return res.status(400).json({ success: false, message: "Fadlan ku qor xogtaada iyo password-ka!" });
        }

        const cleanIdentifier = String(identifier).trim();
        let formattedRole = normalizeRoleKey(role);
        let user = null;

        // 1. Hubinta Ardayga (studentId - case-insensitive)
        if (formattedRole === 'student') {
            user = await Student.findOne({
                where: {
                    studentId: { [Op.iLike]: cleanIdentifier }
                }
            });
            if (!user) {
                return res.status(404).json({ success: false, message: "Student ID-gaan nidaamka kuma jiro sxb!" });
            }
        }
        // 2. Hubinta Waalidka (Phone)
        else if (formattedRole === 'parent') {
            user = await Parent.findOne({ where: { phone: cleanIdentifier } });
            if (!user) {
                return res.status(404).json({ success: false, message: "Nambarkaan waalidka kuma jiro nidaamka!" });
            }
        }
        // 3. Hubinta Macallinka (Teacher table -> fallback SchoolUser)
        else if (formattedRole === 'teacher') {
            user = await Teacher.findOne({
                where: {
                    [Op.or]: [
                        { email: { [Op.iLike]: cleanIdentifier } },
                        { teacherID: { [Op.iLike]: cleanIdentifier } }
                    ]
                }
            });

            if (!user) {
                user = await SchoolUser.findOne({
                    where: { email: { [Op.iLike]: cleanIdentifier } }
                });
            }

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "Email-kan ama Teacher ID-gan kuma jiro nidaamka macallimiinta!"
                });
            }

            if (!user.password) {
                const salt = await bcrypt.genSalt(10);
                const hashedPassword = await bcrypt.hash('123456', salt);
                await user.update({ password: hashedPassword });
                user.password = hashedPassword;
            }
        }
        // 4. Hubinta Staff-ka kale (Email - case-insensitive)
        else {
            user = await SchoolUser.findOne({
                where: { email: { [Op.iLike]: cleanIdentifier } }
            });
            if (!user) {
                return res.status(404).json({ success: false, message: "Email-kan nidaamka kuma jiro sxb!" });
            }
            if (formattedRole && user.role && normalizeRoleKey(user.role) !== formattedRole) {
                return res.status(403).json({
                    success: false,
                    message: `Badhankani badhankaaga ma aha! Role-kaagu waa ${user.role}.`
                });
            }
            if (!formattedRole && user.role) {
                formattedRole = normalizeRoleKey(user.role);
            }
        }

        // Hubi status-ka Account-ka
        if (user.status && String(user.status).toLowerCase() === 'inactive') {
            return res.status(403).json({ success: false, message: "Waa lagaa joojiyay nidaamka, fadlan la xiriir Admin-ka!" });
        }

        // Xaqiijinta Password-ka (Hashed & Plain Text Support)
        let isMatch = false;
        const storedPassword = user.password || '';

        if (storedPassword.startsWith('$2a$') || storedPassword.startsWith('$2b$')) {
            isMatch = await bcrypt.compare(password, storedPassword);
        } else {
            isMatch = (password === storedPassword);
            if (isMatch) {
                const salt = await bcrypt.genSalt(10);
                const hashedPassword = await bcrypt.hash(password, salt);
                await user.update({ password: hashedPassword });
            }
        }

        if (!isMatch) {
            return res.status(400).json({ success: false, message: "Password-ka aad qortay waa khalad sxb!" });
        }

        // Cusbooneysii saacadda ugu dambeysay (Haddii field-ku jiro)
        if (user.lastActive !== undefined && typeof user.update === 'function') {
            try {
                await user.update({ lastActive: new Date() });
            } catch (err) {
                // Ignore haddii uusan column-ku jirin
            }
        }

        const effectiveRole = formattedRole || (user.role ? normalizeRoleKey(user.role) : 'user');
        const expiresIn = getTokenExpiryByRole(effectiveRole);

        // Bixi JWT Token (waafaqsan primary key-ga model kasta)
        const userId =
            effectiveRole === 'student'
                ? (user.studentId || user.id)
                : effectiveRole === 'teacher'
                    ? (user.teacherID || user.id)
                    : (user.id || user.teacherID || user.studentId);

        const token = jwt.sign(
            { id: userId, role: effectiveRole },
            process.env.JWT_SECRET || 'FURE_REER_SCHOOL_SECRET_2026',
            { expiresIn }
        );

        const avatar = user.profileImage || user.image || user.photo || '';

        return res.status(200).json({
            success: true,
            message: `Ku soo dhawaada nidaamka, sxb ${user.firstName || user.name || 'User'}!`,
            token,
            expiresIn,
            user: {
                id: userId,
                studentId: user.studentId || '',
                teacherID: user.teacherID || '',
                firstName: user.firstName || user.name || '',
                lastName: user.lastName || '',
                email: user.email || '',
                phone: user.phone || user.phoneNumber || '',
                shift: user.shift || '',
                qualification: user.qualification || '',
                subject: user.subject || '',
                role: effectiveRole,
                profileImage: avatar,
                image: avatar
            }
        });
    } catch (error) {
        console.error("❌ Login Error:", error);
        return res.status(500).json({ success: false, message: error.message || "Cilad baa dhacday xilliga login-ka." });
    }
};