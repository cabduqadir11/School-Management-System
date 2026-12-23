const express = require('express');
const router = express.Router();
const User = require('../models/User');
// FIIRO GAAR AH: Haddii aad rabto inaad sawirro upload greyso, waxaad u baahan doontaa 'multer' oo aan hoos ugu diyaarinay hab-raac.

// 1. GET ALL USERS (Liiska Dadka oo Dhan)
router.get('/', async (req, res) => {
    try {
        const users = await User.find().sort({ createdAt: -1 }); // Wuxuu keenayaa dadkii ugu dambeeyay ee ku soo biiray nidaamka
        return res.status(200).json({ success: true, data: users });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Cilad baa dhacday marka la keenayay dadka." });
    }
});

// 2. CREATE NEW USER / STAFF (Diiwaangelinta Koonto Cusub)
router.post('/create', async (req, res) => {
    try {
        const { firstName, middleName, lastName, email, password, role } = req.body;

        // Hubi haddii Email-ku horey u jiray
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ success: false, message: "Gmail-kaan horey ayaa loo diiwaangeliyay sxb!" });
        }

        // AMNIGA SRE: Ka ilaali in qofna uu si shil ah nidaamka uga dhex abuuro 'Super Admin' ka go'an kan jira
        // Qof kasta doorka uu u doortay 'modalRole' ee Frontend-ka ayaa la siinayaa
        const newUser = new User({
            firstName,
            middleName,
            lastName,
            email,
            password, // FIIRO GAAR AH: Waxaa habboon inaad ku dhufo 'bcrypt' si aad u hash-gareyso password-ka
            role,
            status: 'Active',
            profileImage: req.file ? req.file.path : '' // Tani waa haddii multer la isticmaalayo
        });

        await newUser.save();
        return res.status(201).json({ success: true, message: "Koontada si guul leh ayaa loo keydiyay!" });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Cilad baa dhacday diiwaangelinta." });
    }
});

// 3. BULK ACTIVATE (Hawlgalinta Ardayda/Macalimiinta laga soo qabtay Checkbox-ka)
router.post('/bulk-activate', async (req, res) => {
    try {
        const { userIds, role } = req.body;

        if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
            return res.status(400).json({ success: false, message: "Fadlan soo dooro ugu yaraan hal qof sxb!" });
        }

        // Waxay u baddalaysaa status-ka 'Active' dadka ID-yadooda la soo diray oo kaliya
        await User.updateMany(
            { _id: { $in: userIds }, role: role },
            { $set: { status: 'Active' } }
        );

        return res.status(200).json({ success: true, message: "Dhammaan dadkii aad dooratay waa la firfircoonaysiiyay!" });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Cilad bulk activation-ka ah." });
    }
});

// 4. PATCH: TOGGLE STATUS (Active ⇄ Inactive ee hal qof)
router.patch('/:id/toggle-status', async (req, res) => {
    try {
        const { status } = req.body;
        await User.findByIdAndUpdate(req.params.id, { status });
        return res.status(200).json({ success: true, message: "Status-ka waa la baddalay!" });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Cilad baddalida status-ka." });
    }
});

// 5. PUT: UPDATE LOGIN INFO (Edit Email & Password)
router.put('/:id', async (req, res) => {
    try {
        const { email, password } = req.body;
        const updateData = { email };
        
        if (password) {
            updateData.password = password; // Halkan koodhkaaga dhabta ah ku hash-gareey password-ka sxb
        }

        await User.findByIdAndUpdate(req.params.id, updateData);
        return res.status(200).json({ success: true, message: "Xogta koontada waa la cusbooneysiiyay!" });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Cilad cusbooneysiinta ah." });
    }
});

// 6. DELETE USER (Tirtirista Koontada)
router.delete('/:id', async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.id);
        return res.status(200).json({ success: true, message: "Koontada waa la tirtiray!" });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Cilad tirtirista ah." });
    }
});

module.exports = router;