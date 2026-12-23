// controllers/studentController.js
const { Student, Parent, Class, Subject } = require('../models');
const bcrypt = require('bcryptjs');

const parseSubjectIds = (subjectIds) => {
    if (!subjectIds) return [];
    let subjectsArray;
    if (typeof subjectIds === 'string') {
        if (subjectIds.startsWith('[')) {
            subjectsArray = JSON.parse(subjectIds);
        } else {
            subjectsArray = subjectIds.split(',').map((id) => id.trim());
        }
    } else if (Array.isArray(subjectIds)) {
        subjectsArray = subjectIds;
    } else {
        subjectsArray = [subjectIds];
    }

    return subjectsArray
        .map((sub) => {
            if (sub && typeof sub === 'object' && sub.id !== undefined) return parseInt(sub.id, 10);
            if (sub && typeof sub === 'object' && sub.subjectId !== undefined) return parseInt(sub.subjectId, 10);
            return parseInt(sub, 10);
        })
        .filter((subId) => !isNaN(subId));
};

const normalizeDate = (incomingDate) => {
    if (incomingDate && incomingDate !== 'Invalid date' && incomingDate !== '') {
        if (typeof incomingDate === 'string') {
            return incomingDate.split('T')[0];
        }
        try {
            return new Date(incomingDate).toISOString().split('T')[0];
        } catch (e) {
            return new Date().toISOString().split('T')[0];
        }
    }
    return new Date().toISOString().split('T')[0];
};

const syncStudentSubjects = async (sequelizeInstance, studentId, subjectIds, replaceExisting = false) => {
    if (!sequelizeInstance || typeof sequelizeInstance.query !== 'function') return;
    const finalSubjectIds = parseSubjectIds(subjectIds);

    if (replaceExisting) {
        await sequelizeInstance.query(
            `DELETE FROM "StudentSubjects" WHERE "studentId" = :studentId;`,
            { replacements: { studentId } }
        );
    }

    for (const subId of finalSubjectIds) {
        await sequelizeInstance.query(
            `INSERT INTO "StudentSubjects" ("studentId", "subjectId", "createdAt", "updatedAt")
             VALUES (:studentId, :subjectId, NOW(), NOW())
             ON CONFLICT DO NOTHING;`,
            { replacements: { studentId, subjectId: subId } }
        );
    }
};

// 1. Diiwaangeli Arday cusub (Create)
exports.addStudent = async (req, res) => {
    try {
        let {
            id, studentId, firstName, lastName, email, password,
            gender, phone, address,
            shift, classId, parentId, teacherId, subjectIds, dayOfRegistration, dayofregistration
        } = req.body;

        const finalStudentId = studentId
            ? String(studentId).trim()
            : (id ? String(id).trim() : null);

        if (!finalStudentId) {
            return res.status(400).json({ message: "Fadlan soo qor ID-ga aad u rantihiin ardayga sxb!" });
        }

        const studentExists = await Student.findByPk(finalStudentId);
        if (studentExists) {
            return res.status(400).json({ message: "Cilad! ID-gan arday kale ayaa horey loogu diiwaangeliyey sxb." });
        }

        const photo = req.file ? `/uploads/${req.file.filename}` : null;

        if (classId === '' || classId === 'undefined') classId = null;
        if (parentId === '' || parentId === 'undefined') parentId = null;
        if (teacherId === '' || teacherId === 'undefined') teacherId = null;
        if (!email || email === '' || email === 'undefined') email = null;

        if (Array.isArray(teacherId)) {
            teacherId = teacherId.length > 0 ? teacherId[0] : null;
        }

        const validRegDate = normalizeDate(dayOfRegistration || dayofregistration);

        const rawPassword = (password && String(password).trim() !== '')
            ? String(password).trim()
            : '123456';

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(rawPassword, salt);

        const newStudent = await Student.create({
            studentId: finalStudentId,
            firstName,
            lastName,
            email,
            password: hashedPassword,
            dateOfBirth: validRegDate,
            gender: gender || 'Male',
            phone,
            address,
            shift: shift || 'Morning',
            classId,
            parentId,
            teacherId,
            photo,
            status: 'Active'
        });

        if (subjectIds) {
            try {
                await syncStudentSubjects(Student.sequelize, finalStudentId, subjectIds, false);
            } catch (pErr) {
                console.error("⚠️ Qalad baa dhacay maadooyinka:", pErr);
            }
        }

        res.status(201).json(newStudent);
    } catch (error) {
        console.error("❌ Dhibka dhacay (Add):", error);
        res.status(500).json({ message: error.message });
    }
};

// 2. Soo saar dhamaan ardayda (Read)
exports.getAllStudents = async (req, res) => {
    try {
        const students = await Student.findAll();
        const modelSequelize = Student.sequelize;

        const formattedStudents = await Promise.all(students.map(async (student) => {
            let parentData = null;
            let classData = null;
            let studentSubjects = [];

            if (student.parentId) {
                try { parentData = await Parent.findByPk(student.parentId); } catch (e) {}
            }
            if (student.classId) {
                try { classData = await Class.findByPk(student.classId); } catch (e) {}
            }

            try {
                if (modelSequelize && typeof modelSequelize.query === 'function') {
                    const [subjects] = await modelSequelize.query(
                        `SELECT s.* FROM "Subjects" AS s
                         JOIN "StudentSubjects" AS ss ON s.id = ss."subjectId"
                         WHERE ss."studentId" = :studentId;`,
                        { replacements: { studentId: student.studentId } }
                    );
                    studentSubjects = subjects;
                }
            } catch (e) {
                console.error("⚠️ Qalad baa dhacay soo saarista maadooyinka:", e);
            }

            const plainStudent = student.get({ plain: true });
            delete plainStudent.password;
            plainStudent.dayOfRegistration = plainStudent.dateOfBirth;
            plainStudent.dayofregistration = plainStudent.dateOfBirth;
            plainStudent.parentInfo = parentData;
            plainStudent.classInfo = classData;
            plainStudent.Class = classData;
            plainStudent.subjects = studentSubjects;

            return plainStudent;
        }));

        res.json(formattedStudents);
    } catch (error) {
        console.error("❌ BACKEND ERROR (getAllStudents):", error);
        res.status(500).json({ message: error.message });
    }
};

// 3. WAX KA BEDDELKA ARDAYGA (Update)
exports.updateStudent = async (req, res) => {
    try {
        const targetId = req.params.studentId || req.params.id;

        if (!targetId || targetId === 'undefined') {
            return res.status(400).json({ message: "Cilad! ID-ga ardayga la cusboonaysiinayo lama helin sxb." });
        }

        const existingStudent = await Student.findOne({ where: { studentId: targetId } });
        if (!existingStudent) {
            return res.status(404).json({ message: "Ardayga lama helin sxb." });
        }

        const updatedFields = {};
        const allowedFields = [
            'firstName', 'lastName', 'email',
            'gender', 'phone', 'address', 'shift', 'status',
            'classId', 'parentId', 'teacherId'
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                if (field === 'email' && (req.body[field] === '' || req.body[field] === 'undefined')) {
                    updatedFields[field] = null;
                } else {
                    updatedFields[field] = req.body[field];
                }
            }
        });

        // Kaliya hash-garee password-ka haddii mid cusub oo aan madhnayn la soo diray
        if (req.body.password !== undefined && String(req.body.password).trim() !== '') {
            const salt = await bcrypt.genSalt(10);
            updatedFields.password = await bcrypt.hash(String(req.body.password).trim(), salt);
        }

        const incomingDate = req.body.dayOfRegistration || req.body.dayofregistration || req.body.dateOfBirth;
        if (incomingDate !== undefined) {
            updatedFields.dateOfBirth = normalizeDate(incomingDate);
        }

        if (updatedFields.classId === '' || updatedFields.classId === 'undefined') updatedFields.classId = null;
        if (updatedFields.parentId === '' || updatedFields.parentId === 'undefined') updatedFields.parentId = null;
        if (updatedFields.teacherId === '' || updatedFields.teacherId === 'undefined') updatedFields.teacherId = null;

        if (Array.isArray(updatedFields.teacherId)) {
            updatedFields.teacherId = updatedFields.teacherId.length > 0 ? updatedFields.teacherId[0] : null;
        }

        if (req.file) {
            updatedFields.photo = `/uploads/${req.file.filename}`;
        }

        await Student.update(updatedFields, { where: { studentId: targetId } });

        if (req.body.subjectIds !== undefined) {
            try {
                await syncStudentSubjects(Student.sequelize, targetId, req.body.subjectIds, true);
            } catch (pErr) {
                console.error("⚠️ Qalad maadooyinka Update-ka:", pErr);
            }
        }

        const updatedStudent = await Student.findOne({ where: { studentId: targetId } });
        if (updatedStudent) {
            const plain = updatedStudent.get({ plain: true });
            delete plain.password;
            plain.dayOfRegistration = plain.dateOfBirth;
            plain.dayofregistration = plain.dateOfBirth;
            return res.status(200).json(plain);
        }

        res.status(200).json({ message: "Update-ku wuu guulaystay sxb" });
    } catch (error) {
        console.error("❌ UPDATE ERROR:", error);
        res.status(500).json({ error: error.message });
    }
};

// 4. TIRTIRIDDA ARDAYGA (Delete)
exports.deleteStudent = async (req, res) => {
    try {
        const { id } = req.params;
        const student = (await Student.findByPk(id)) || (await Student.findOne({ where: { studentId: id } }));
        if (!student) {
            return res.status(404).json({ message: "Ardayga lama helin sxb" });
        }

        try {
            const modelSequelize = Student.sequelize;
            if (modelSequelize && typeof modelSequelize.query === 'function') {
                await modelSequelize.query(
                    `DELETE FROM "StudentSubjects" WHERE "studentId" = :studentId;`,
                    { replacements: { studentId: student.studentId } }
                );
            }
        } catch (subErr) {}

        await student.destroy();
        return res.status(200).json({ message: "Ardayga si guul leh ayaa loo tirtiray sxb." });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 5. Soo saar hal arday
exports.getStudentById = async (req, res) => {
    try {
        const { id } = req.params;
        const student = (await Student.findByPk(id)) || (await Student.findOne({ where: { studentId: id } }));
        if (!student) return res.status(404).json({ message: "Ardayga lama helin!" });

        let parentData = null;
        let classData = null;
        let studentSubjects = [];

        if (student.parentId) {
            try { parentData = await Parent.findByPk(student.parentId); } catch (e) {}
        }
        if (student.classId) {
            try { classData = await Class.findByPk(student.classId); } catch (e) {}
        }

        try {
            const modelSequelize = Student.sequelize;
            if (modelSequelize && typeof modelSequelize.query === 'function') {
                const [subjects] = await modelSequelize.query(
                    `SELECT s.* FROM "Subjects" AS s
                     JOIN "StudentSubjects" AS ss ON s.id = ss."subjectId"
                     WHERE ss."studentId" = :studentId;`,
                    { replacements: { studentId: student.studentId } }
                );
                studentSubjects = subjects;
            }
        } catch (e) {
            console.error("⚠️ Qalad baa dhacay soo saarista maadooyinka (Single):", e);
        }

        const plainStudent = student.get({ plain: true });
        delete plainStudent.password;
        plainStudent.dayOfRegistration = plainStudent.dateOfBirth;
        plainStudent.dayofregistration = plainStudent.dateOfBirth;
        plainStudent.parentInfo = parentData;
        plainStudent.classInfo = classData;
        plainStudent.Class = classData;
        plainStudent.subjects = studentSubjects;

        res.json(plainStudent);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};