const Class = require('../models/Class');

// Soo saar dhamaan fasallada
exports.getAllClasses = async (req, res) => {
    try {
        const classes = await Class.findAll();
        res.json(classes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Abuur fasal cusub
// Abuur fasal cusub (Habka la safe-gareeyay sxb)
exports.addClass = async (req, res) => {
    try {
        // 1. Kala thir-thir xogta ka tilaamaysa foomka si toos ah
        const { className, section, shift } = req.body;

        // 2. Hubi in xogta daruuriga ah ay soo gaartay controller-ka
        if (!className) {
            return res.status(400).json({ message: "Fadlan magaca fasalka (className) waa qasab sxb!" });
        }

        // 3. Kaliya dhex dhig model-ka waxyaalaha uu u baahan yahay
        // Gudaha classController.js -> addClass:
// Gudaha classController.js -> addClass ku baddel khadkan:
const newClass = await Class.create({
    className,
    section: section || null,
    shift: shift || 'Morning'  // 👈 Haddii foomka React-ka uu madhnaado, si automatic ah u sii 'Subax' si uusan error u tuurin!
});
        res.status(201).json({ message: "Fasalka waa la abuuray si guul leh sxb!", newClass });
    } catch (error) {
        // Halkan wuxuu inoo soo bandhigi doonaa haddii uu error jiro
        res.status(500).json({ message: "Cilad ayaa ka dhacday server-ka!", error: error.message });
    }
};

// Tirtir fasal
exports.deleteClass = async (req, res) => {
    try {
        await Class.destroy({ where: { id: req.params.id } });
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateClass = async (req, res) => {
    try {
        const { id } = req.params;
        await Class.update(req.body, { where: { id: id } });
        res.json({ message: "Fasalka waa la cusboonaysiiyay!" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};