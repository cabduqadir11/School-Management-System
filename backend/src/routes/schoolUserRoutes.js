const express = require('express');
const router = express.Router();
const schoolUserController = require('../controllers/schoolUserController');
const multer = require('multer');
const SchoolUser = require('../models/SchoolUser');
const bcrypt = require('bcryptjs');
const path = require('path');

// 📸 SAWIRKA CONFIG: Multer habayn si uu sawirka magaciisa u haysto uuna u dhigo folder-ka saxda ah
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/'); // Hubi in folder-kan 'uploads' uu jiro sxb
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// 🚀 MARINKA DIIWAANGELINTA (CREATE USER)
router.post('/create', upload.any(), async (req, res) => {
    try {
        console.log("➡️ Xogta Frontend-ka ka timid waa:", req.body);
        
        let { firstName, middleName, lastName, email, password, role, status } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Fadlan email-ka iyo password-ka waa muhiim sxb!" });
        }

        // 1. XALKA ENUM-KA (ROLE)
        if (role === 'super_user' || role === 'super_admin') {
            role = 'admin'; 
        }

        const userExists = await SchoolUser.findOne({ where: { email } });
        if (userExists) {
            return res.status(400).json({ message: "Email-kan horey ayaa loo diwaangeliyey sxb!" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 2. XALKA SAWIRKA
        const photoPath = (req.files && req.files.length > 0) ? `/uploads/${req.files[0].filename}` : '';

        // 3. XALKA STATUS-KA
        const finalStatus = status || 'Active';

        const newUser = await SchoolUser.create({
            firstName: firstName || '',
            middleName: middleName || '',
            lastName: lastName || '',
            email: email,
            password: hashedPassword,
            role: role || 'student', // 🌟 Waxaan ka beddelnay 'staff' oo aan DB-ka ku jirin aan ka dhignay 'student'
            status: finalStatus,
            photo: photoPath // Hubi in model-kaaga SchoolUser uu leeyahay attributes-ka 'photo' ama 'profileImage'
        });

        console.log("✅ Qof cusub ayaa guul ku galay Database-ka!");
        return res.status(201).json({ success: true, message: "Guul! Isticmaalaha waa la diwaangeliyey.", data: newUser });
    } catch (error) {
        console.error("❌ CILADDA DHABTA AH EE DATABASE-KA WAA TAN SXB:", error);
        return res.status(500).json({ message: "Cilad gudaha ah: " + error.message });
    }
});

// Endpoints-ka kale
router.get('/', schoolUserController.getAllSchoolUsers);
router.put('/:id', schoolUserController.updateSchoolUser);
router.patch('/:id/status', schoolUserController.toggleSchoolUserStatus);
router.delete('/:id', schoolUserController.deleteSchoolUser);

module.exports = router;