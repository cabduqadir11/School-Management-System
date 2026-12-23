// controllers/teacherController.js
const Teacher = require('../models/Teacher');
const multer = require('multer');
const path = require('path');

// 📷 1. NIDAAMKA MULTER EE SAWIRKA QABANAYA
const storage = multer.diskStorage({
    destination: (req, file, cb) => { cb(null, 'uploads/'); }, // Folder-ka sawirradu galayaan
    filename: (req, file, cb) => { cb(null, Date.now() + path.extname(file.originalname)); }
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) { cb(null, true); } 
    else { cb(new Error('Fadlan soo rukh sawir oo kaliya sxb!'), false); }
};

exports.uploadImage = multer({ storage: storage, fileFilter: fileFilter }).single('image');

// 📊 2. SOO SAAR DHAMAAN MACALLIMIINTA
exports.getAllTeachers = async (req, res) => {
    try {
        const teachers = await Teacher.findAll();
        res.json(teachers);
    } catch (error) { res.status(500).json({ message: error.message }); }
};

// 💾 3. DIIWAANGELI MACALLIN CUSUB (WATA SAWIR IYO ID-GAAD QORTAY)
exports.addTeacher = async (req, res) => {
    try {
        const { 
            teacherID, firstName, lastName, email, subject, phone, gender,
            address, qualification, joiningDate, salary, shift, status 
        } = req.body;

        if (!teacherID) { return res.status(400).json({ message: "Fadlan soo qor ID-ga macallinka sxb!" }); }

        const teacherExists = await Teacher.findOne({ where: { teacherID: teacherID } });
        if (teacherExists) { return res.status(400).json({ message: "Cilad! ID-gan macallin kale ayaa leh sxb." }); }

        // Haddii sawir la soo rukhay jidkiisa (path) qaado, haddii kalena maran (null) ka dhig
        const imagePath = req.file ? `/uploads/${req.file.filename}` : null;

        const teacher = await Teacher.create({
            teacherID, firstName, lastName, email, subject, phone, gender,
            address, qualification, joiningDate, salary, shift, status,
            image: imagePath // 👈 Sawirka halkan baa lagu daray sxb
        });

        res.status(201).json({ message: "Macallinka waa la diiwaangeliyey si guul leh!", teacher });
    } catch (error) { 
        // 👁️ Kani wuxuu keenayaa in terminal-ka server-ka uu ku qoro ciladda rasmiga ah sxb!
        console.error("Cilada Sequelize sxb: ", error);
        res.status(500).json({ message: error.message }); }
};

// ❌ 4. TIRTIR MACALLIN
exports.deleteTeacher = async (req, res) => {
    try {
        // Waxay ku tirtiraysaa teacherID-ga rasmiga ah ee aad gacanta ku qortay
        await Teacher.destroy({ where: { teacherID: req.params.id } });
        res.status(200).json({ message: "Macallinka waa la tirtiray sxb!" });
    } catch (error) { res.status(500).json({ message: error.message }); }
};

// 🔄 5. CUSBOONAYSII MACALLINKA
exports.updateTeacher = async (req, res) => {
    try {
        const { id } = req.params;
        let updateData = { ...req.body };
        
        // Haddii marka la edit-gareynayo sawir cusub la soo dhigay, jidka cusub bixi
        if (req.file) { updateData.image = `/uploads/${req.file.filename}`; }

        await Teacher.update(updateData, { where: { teacherID: id } });
        res.json({ message: "Macallinka waa la cusboonaysiiyay!" });
    } catch (error) { res.status(500).json({ message: error.message }); }
};