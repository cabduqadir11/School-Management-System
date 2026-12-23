const SchoolUser = require('../models/SchoolUser');
const Student = require('../models/Student');
const Parent = require('../models/Parent');
const Teacher = require('../models/Teacher');
const { Op } = require('sequelize');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const normalizeRoleKey = (r) =>
    String(r || '')
        .trim()
        .toLowerCase()
        .replace(/[\s_-]+/g, '');

const getTokenExpiryByRole = (rawRole) => {
    const roleKey = normalizeRoleKey(rawRole);

    if (roleKey === 'admin' || roleKey === 'superadmin' || roleKey === 'superuser') {
        return '100y'; // Admin ma xirmo
    }
    if (roleKey === 'teacher') {
        return '1h'; // Macallinka: 1 saacad
    }
    if (roleKey === 'director' || roleKey === 'headteacher' || roleKey === 'finance') {
        return '2h'; // Director, Head Teacher, Finance: 2 saacadood
    }

    return '2h';
};

// 1. CREATE USER
exports.createSchoolUser = async (req, res) => {
    try {
        const { firstName, middleName, lastName, email, password, role, status, schoolId } = req.body;
        const cleanEmail = email ? String(email).toLowerCase().trim() : '';

        if (!cleanEmail) {
            return res.status(400).json({ success: false, message: "Fadlan gali email-ka!" });
        }

        const userExists = await SchoolUser.findOne({ where: { email: cleanEmail } });
        if (userExists) {
            return res.status(400).json({ success: false, message: "Email-kan mar hore ayaa la diwaangeliyey sxb!" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password || '1234', salt);

        const newUser = await SchoolUser.create({
            firstName,
            middleName,
            lastName,
            email: cleanEmail,
            password: hashedPassword,
            role,
            status: status || 'Active',
            schoolId
        });

        return res.status(201).json({ success: true, message: "Qofka si guul leh ayaa loo diwaangeliyey!", data: newUser });
    } catch (error) {
        console.error("Cilad diiwaangelinta:", error);
        return res.status(500).json({ success: false, message: "Waa ku guuldareystay diiwaangelinta user-ka." });
    }
};

// 2. GET ALL USERS
exports.getAllSchoolUsers = async (req, res) => {
    try {
        const users = await SchoolUser.findAll({
            attributes: { exclude: ['password'] },
            order: [['createdAt', 'DESC']]
        });
        return res.status(200).json({ success: true, data: users });
    } catch (error) {
        console.error("Cilad:", error);
        return res.status(500).json({ success: false, message: "Waa la waayay liiska isticmaalayaasha!" });
    }
};

// 3. UPDATE USER
exports.updateSchoolUser = async (req, res) => {
    const { id } = req.params;
    const { firstName, middleName, lastName, email, role, status, schoolId, password } = req.body;
    try {
        const user = uuidRegex.test(id)
            ? await SchoolUser.findByPk(id)
            : await SchoolUser.findOne({ where: { schoolId: id } });

        if (!user) {
            return res.status(404).json({ success: false, message: "Qofkan laguma arkin dugsiga sxb!" });
        }

        const updateData = {
            firstName,
            middleName,
            lastName,
            email: email ? String(email).toLowerCase().trim() : user.email,
            role,
            status,
            schoolId
        };

        if (password && String(password).trim() !== '') {
            const salt = await bcrypt.genSalt(10);
            updateData.password = await bcrypt.hash(String(password).trim(), salt);
        }

        await user.update(updateData);
        return res.status(200).json({ success: true, message: "Xogtii si guul leh ayaa loo cusbooneysiiyay!" });
    } catch (error) {
        console.error("Cilad Update:", error);
        return res.status(500).json({ success: false, message: "Waa ku guuldareystay cusbooneysiinta xogta!" });
    }
};

// 4. TOGGLE STATUS (Active / Inactive)
exports.toggleSchoolUserStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    try {
        const user = uuidRegex.test(id)
            ? await SchoolUser.findByPk(id)
            : await SchoolUser.findOne({ where: { schoolId: id } });

        if (!user) {
            return res.status(404).json({ success: false, message: "User-ka lama helin!" });
        }

        await user.update({ status });
        return res.status(200).json({ success: true, message: `Status-gii qofka waxaa laga dhigay ${status}!` });
    } catch (error) {
        console.error("Cilad Status:", error);
        return res.status(500).json({ success: false, message: "Waa ku guuldareystay beddelka status-ka." });
    }
};

// 5. DELETE USER
exports.deleteSchoolUser = async (req, res) => {
    const { id } = req.params;
    try {
        const user = uuidRegex.test(id)
            ? await SchoolUser.findByPk(id)
            : await SchoolUser.findOne({ where: { schoolId: id } });

        if (!user) {
            return res.status(404).json({ success: false, message: "User-kan mar hore ayaa la tirtiray ama lama helin!" });
        }

        await user.destroy();
        return res.status(200).json({ success: true, message: "User-gii si buuxda ayaa loo tirtiray!" });
    } catch (error) {
        console.error("Cilad Delete:", error);
        return res.status(500).json({ success: false, message: "Waa ku guuldareystay tirtirista user-ka!" });
    }
};

// 6. MULTI-ROLE LOGIN USER (SMART AUTO-MATCH & BCRYPT SAFE)
exports.loginUser = async (req, res) => {
    try {
        const identifier = req.body.identifier || req.body.email;
        const { password, role } = req.body;

        if (!identifier || !password) {
            return res.status(400).json({
                success: false,
                message: "Fadlan soo qor xogtaada gelitaanka iyo password-ka!"
            });
        }

        const cleanIdentifier = String(identifier).trim();
        let user = null;
        const formattedRole = role ? String(role).toLowerCase().trim() : '';

        // 1. Ardayga: waxaa laga baadhaa miiska Student iyadoo la adeegsanayo Student ID
        if (formattedRole === 'student') {
            user = await Student.findOne({
                where: {
                    [Op.or]: [
                        { studentId: cleanIdentifier },
                        { studentID: cleanIdentifier }
                    ]
                }
            });
            if (!user) {
                return res.status(404).json({ success: false, message: "Student ID-gaan nidaamka kuma jiro sxb!" });
            }
        }
        // 2. Waalidka: waxaa laga baadhaa miiska Parent iyadoo la adeegsanayo Phone
        else if (formattedRole === 'parent') {
            user = await Parent.findOne({ where: { phone: cleanIdentifier } });
            if (!user) {
                return res.status(404).json({ success: false, message: "Nambarkaan waalidka kuma jiro nidaamka!" });
            }

            if (!user.password) {
                const salt = await bcrypt.genSalt(10);
                const hashedPassword = await bcrypt.hash('123456', salt);
                await user.update({ password: hashedPassword });
                user.password = hashedPassword;
            }
        }
        // 3. Macallinka: marka hore ka baadh Teacher, haddii laga waayo SchoolUser
        else if (formattedRole === 'teacher') {
            const cleanEmail = cleanIdentifier.toLowerCase();
            user = await Teacher.findOne({
                where: {
                    [Op.or]: [
                        { email: cleanEmail },
                        { teacherID: cleanIdentifier }
                    ]
                }
            });

            if (!user) {
                user = await SchoolUser.findOne({ where: { email: cleanEmail } });
            }

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "Email-kan ama Teacher ID-gan kuma jiro nidaamka macallimiinta!"
                });
            }

            // Haddii macallin hore uusan password lahayn, u dhig default 123456
            if (!user.password) {
                const salt = await bcrypt.genSalt(10);
                const hashedPassword = await bcrypt.hash('123456', salt);
                await user.update({ password: hashedPassword });
                user.password = hashedPassword;
            }
        }
        // 4. Staff-ka kale (Admin, Director, Head Teacher, Finance): miiska SchoolUser
        else {
            const cleanEmail = cleanIdentifier.toLowerCase();
            user = await SchoolUser.findOne({ where: { email: cleanEmail } });
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "Email-kan kuma jiro nidaamka maamulka!"
                });
            }

            if (formattedRole && user.role && user.role.toLowerCase().trim() !== formattedRole) {
                return res.status(403).json({
                    success: false,
                    message: `Account-kan wuxuu u diiwaangashan yahay ${user.role}, ee ma aha ${role}!`
                });
            }
        }

        if (user.status && user.status === 'Inactive') {
            return res.status(403).json({ success: false, message: "Waa lagaa joojiyay nidaamka, fadlan la xiriir Admin-ka!" });
        }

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

        const userId = user.teacherID || user.id || user.studentId;
        const userRole = formattedRole || (user.role ? user.role.toLowerCase().trim() : 'user');
        const expiresIn = getTokenExpiryByRole(userRole);

        const token = jwt.sign(
            { id: userId, role: userRole },
            process.env.JWT_SECRET || 'FURE_REER_SCHOOL_SECRET_2026',
            { expiresIn }
        );

        return res.status(200).json({
            success: true,
            message: `Ku soo dhawaada nidaamka, ${user.firstName || user.name || 'User'}!`,
            token,
            expiresIn,
            user: {
                id: userId,
                firstName: user.firstName || user.name || '',
                lastName: user.lastName || '',
                role: userRole,
                profileImage: user.profileImage || user.image || user.photo || ''
            }
        });
    } catch (error) {
        console.error("❌ Login Error:", error);
        return res.status(500).json({ success: false, message: error.message || "Cilad baa dhacday xilliga login-ka." });
    }
};