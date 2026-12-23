// src/controllers/subjectController.js
const { Subject } = require('../models'); 

// 📊 1. SOO SAAR DHAMAAN MAADOOYINKA
exports.getAllSubjects = async (req, res) => {
    try {
        const subjects = await Subject.findAll();
        return res.status(200).json(subjects);
    } catch (error) {
        console.error("Cilada getAllSubjects sxb: ", error);
        return res.status(500).json({ message: error.message });
    }
};

// 💾 2. DIIWAANGELI MAADDO CUSUB
exports.createSubject = async (req, res) => {
    try {
        // 🚀 SXB FIX: Halkan waxaa lagu daray subjectType si looga soo saaro req.body
        const { subjectName, subjectCode, subjectType } = req.body;

        // Hubi in xogta ay soo dhammaatay
        if (!subjectName || !subjectCode) {
            return res.status(400).json({ message: "Fadlan buuxi Magaca iyo Koodhka maadada sxb!" });
        }

        // Hubi in koodhka maadada horay loo isticmaalay iyo in kale
        const subjectExists = await Subject.findOne({ where: { subjectCode: subjectCode } });
        if (subjectExists) {
            return res.status(400).json({ message: "Cilad! Koodhkan maaddo kale ayaa leh sxb." });
        }

        // Abuurista maadada cusub
        const newSubject = await Subject.create({
            subjectName,
            subjectCode,
            subjectType: subjectType || 'Core' // 🚀 SXB FIX: Database-ka u gudbi subjectType-ka foomka laga soo doortay
        });

        return res.status(201).json({ 
            message: "Maaddada waa la diiwaangeliyey si guul leh! 🎉", 
            subject: newSubject 
        });

    } catch (error) {
        console.error("Cilada createSubject sxb: ", error);
        return res.status(500).json({ message: error.message });
    }
};

// 🔄 3. CUSBOONAYSII MAADDADA
exports.updateSubject = async (req, res) => {
    try {
        const { id } = req.params;
        // 🚀 SXB FIX: Halkan na waxaa lagu daray subjectType si looga soo jiido foomka Edit-ka
        const { subjectName, subjectCode, subjectType } = req.body;

        // 🚀 SXB FIX: Koodhka update-ka hadda wuxuu baddeli doonaa saddexdaba
        await Subject.update(
            { subjectName, subjectCode, subjectType }, 
            { where: { id: id } }
        );
        
        return res.status(200).json({ message: "Maaddada waa la cusboonaysiiyay!" });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

// ❌ 4. TIRTIR MAADDADA
exports.deleteSubject = async (req, res) => {
    try {
        const { id } = req.params;
        await Subject.destroy({ where: { id: id } });
        return res.status(200).json({ message: "Maaddada waa la tirtiray sxb!" });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

// 🎓 5. IS-QORISTA (ENROLL STUDENT)
exports.enrollStudent = async (req, res) => {
    try {
        return res.status(200).json({ message: "Ardayga waa la is-qoray!" });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};