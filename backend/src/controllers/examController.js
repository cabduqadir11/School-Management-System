const Exam = require('../models/Exam');

// Helper Function: Otomaatig u xisaabi marka aan status la soo dirin
const calculateExamStatus = (startDate, endDate) => {
  if (!startDate || !endDate) return 'Pending';

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);

  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  if (today < start) {
    return 'Pending';
  } else if (today >= start && today <= end) {
    return 'Active';
  } else {
    return 'Completed';
  }
};

// 1. Create - Abuurid Exam Cusub
exports.createExam = async (req, res) => {
  try {
    const { title, term, academicYear, startDate, endDate, status } = req.body;
    
    if (!title || !term || !academicYear) {
      return res.status(400).json({ message: 'Fadlan soo geli title, term, iyo academicYear' });
    }

    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
      return res.status(400).json({ message: 'Start date ma ka dambayn karto End date' });
    }

    // Tixgeli status-ka uu isticmaaluhu soo doortay; haddii kale otomaatig u xisaabi
    let finalStatus = status;
    if (!finalStatus) {
      finalStatus = (startDate && endDate) 
        ? calculateExamStatus(startDate, endDate) 
        : 'Pending';
    }

    const newExam = await Exam.create({
      title,
      term,
      academicYear,
      startDate: startDate || null,
      endDate: endDate || null,
      status: finalStatus
    });

    return res.status(201).json({ message: 'Exam-ka waa la abuuray si guul ah', data: newExam });
  } catch (error) {
    return res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// 2. Read All
exports.getAllExams = async (req, res) => {
  try {
    const exams = await Exam.findAll({ order: [['createdAt', 'DESC']] });
    return res.status(200).json(exams);
  } catch (error) {
    return res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// 3. Read Single
exports.getExamById = async (req, res) => {
  try {
    const exam = await Exam.findByPk(req.params.id);
    if (!exam) {
      return res.status(404).json({ message: 'Exam-kan ma jiro' });
    }
    return res.status(200).json(exam);
  } catch (error) {
    return res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// 4. Update - Wax ka baddalida Exam
exports.updateExam = async (req, res) => {
  try {
    const exam = await Exam.findByPk(req.params.id);
    if (!exam) {
      return res.status(404).json({ message: 'Exam-kan la cusbooneysiinayo ma jiro' });
    }

    const { title, term, academicYear, startDate, endDate, status } = req.body;

    const updatedStartDate = startDate !== undefined ? startDate : exam.startDate;
    const updatedEndDate = endDate !== undefined ? endDate : exam.endDate;

    if (updatedStartDate && updatedEndDate && new Date(updatedStartDate) > new Date(updatedEndDate)) {
      return res.status(400).json({ message: 'Start date ma ka dambayn karto End date' });
    }

    // Haddii status la soo diray (xataa haddii uu yahay qiime cusub), isticmaal midkaas.
    // Haddii lagu soo diri waayo req.body kaliya u laabo xisaabinta otomaatiga ah.
    const finalStatus = status ? status : calculateExamStatus(updatedStartDate, updatedEndDate);

    await exam.update({
      title: title || exam.title,
      term: term || exam.term,
      academicYear: academicYear || exam.academicYear,
      startDate: updatedStartDate,
      endDate: updatedEndDate,
      status: finalStatus
    });

    return res.status(200).json({ message: 'Exam-ka waa la cusbooneysiiyay', data: exam });
  } catch (error) {
    return res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// 5. Delete
exports.deleteExam = async (req, res) => {
  try {
    const exam = await Exam.findByPk(req.params.id);
    if (!exam) {
      return res.status(404).json({ message: 'Exam-kan la tirayo ma jiro' });
    }

    await exam.destroy();
    return res.status(200).json({ message: 'Exam-ka waa la tiray si guul ah' });
  } catch (error) {
    return res.status(500).json({ message: 'Server Error', error: error.message });
  }
};