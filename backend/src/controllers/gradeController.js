const Grade = require('../models/Grade');

// 1. Hel dhammaan darajooyinka
exports.getAllGrades = async (req, res) => {
  try {
    const grades = await Grade.findAll({ order: [['minPercentage', 'DESC']] });
    res.json(grades);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 2. Geli darajo cusub
exports.createGrade = async (req, res) => {
  try {
    const newGrade = await Grade.create(req.body);
    res.status(201).json(newGrade);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// 3. Wax ka beddel darajada
exports.updateGrade = async (req, res) => {
  try {
    const { id } = req.params;
    const [updated] = await Grade.update(req.body, { where: { id } });
    if (!updated) {
      return res.status(404).json({ message: 'Darajada lama helin' });
    }
    const updatedGrade = await Grade.findByPk(id);
    res.json(updatedGrade);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// 4. Tirtir darajada
exports.deleteGrade = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Grade.destroy({ where: { id } });
    if (!deleted) {
      return res.status(404).json({ message: 'Darajada lama helin' });
    }
    res.json({ message: 'Darajada waa la tirtiray' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};