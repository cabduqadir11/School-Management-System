const { Mark, Grade, Student, sequelize } = require('../models');
const { Op } = require('sequelize');

// Caawiye (Helper) ka soo saara Grade-ka Database-ka iyadoo la eegayo percentage-ka
const getGradeFromPercentage = async (percentage) => {
  try {
    const matchingGrade = await Grade.findOne({
      where: {
        minPercentage: { [Op.lte]: percentage },
        maxPercentage: { [Op.gte]: percentage }
      }
    });
    return {
      grade: matchingGrade ? matchingGrade.gradeName : 'F',
      remarks: matchingGrade ? matchingGrade.remarks : ''
    };
  } catch (error) {
    return { grade: 'F', remarks: '' };
  }
};

// Soo kaxaynta dhammaan dhibcaha
exports.getAllMarks = async (req, res) => {
  try {
    const marks = await Mark.findAll();
    res.status(200).json(marks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Gelinta dhibco cusub (Create Mark)
exports.createMark = async (req, res) => {
  try {
    const { examId, studentId, subjectId, marksObtained, totalMarks, remarks } = req.body;
    
    if (!studentId) {
      return res.status(400).json({ 
        message: `Cilad: Student ID waa khasab.` 
      });
    }

    const total = totalMarks || 100;
    const percentage = (marksObtained / total) * 100;
    
    const { grade, remarks: gradeRemarks } = await getGradeFromPercentage(percentage);
    const status = grade === 'F' ? 'Fail' : 'Pass';

    const newMark = await Mark.create({
      examId,
      studentId,
      subjectId,
      marksObtained,
      totalMarks: total,
      percentage,
      grade,
      status,
      remarks: remarks || gradeRemarks
    });

    res.status(201).json({ message: 'Dhibcaha si guul ah ayaa loo diiwaan geliyay', data: newMark });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Cusbooneysiinta dhibcaha (Update Mark)
exports.updateMark = async (req, res) => {
  try {
    const { id } = req.params;
    const { marksObtained, totalMarks, remarks } = req.body;

    const mark = await Mark.findByPk(id);
    if (!mark) {
      return res.status(404).json({ message: 'Dhibcahan lama helin' });
    }

    const total = totalMarks || mark.totalMarks;
    const obtained = marksObtained !== undefined ? marksObtained : mark.marksObtained;
    const percentage = (obtained / total) * 100;
    
    const { grade, remarks: gradeRemarks } = await getGradeFromPercentage(percentage);
    const status = grade === 'F' ? 'Fail' : 'Pass';

    await mark.update({
      marksObtained: obtained,
      totalMarks: total,
      percentage,
      grade,
      status,
      remarks: remarks !== undefined ? remarks : gradeRemarks
    });

    res.status(200).json({ message: 'Dhibcaha waa la cusbooneysiiyay', data: mark });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Tirtiridda dhibcaha (Delete Mark)
exports.deleteMark = async (req, res) => {
  try {
    const { id } = req.params;
    const mark = await Mark.findByPk(id);
    if (!mark) {
      return res.status(404).json({ message: 'Dhibcahan lama helin' });
    }

    await mark.destroy();
    res.status(200).json({ message: 'Dhibcaha waa la tirtiray' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Xisaabinta iyo soo saaridda kala-horraynta ardayda (Student Ranks)
// Xisaabinta iyo soo saaridda kala-horraynta ardayda (Student Ranks) iyadoo la isticmaalayo Exam iyo Class filter
exports.getStudentRanks = async (req, res) => {
  try {
    const { examId, classId } = req.query;

    let whereClause = {};
    if (examId) {
      whereClause.examId = examId;
    }

    let studentWhereClause = {};
    if (classId) {
      studentWhereClause.classId = classId;
    }

    const ranks = await Mark.findAll({
      where: whereClause,
      attributes: [
        'studentId',
        [sequelize.fn('SUM', sequelize.col('marksObtained')), 'totalObtained'],
        [sequelize.fn('SUM', sequelize.col('totalMarks')), 'totalPossible'],
        [sequelize.fn('AVG', sequelize.col('percentage')), 'averagePercentage']
      ],
      include: [
        {
          model: Student,
          as: 'Student',
          attributes: ['firstName', 'lastName', 'classId'],
          where: Object.keys(studentWhereClause).length > 0 ? studentWhereClause : undefined
        }
      ],
      group: [
        'Mark.studentId',
        'Student.studentId',
        'Student.firstName',
        'Student.lastName',
        'Student.classId'
      ],
      order: [[sequelize.fn('AVG', sequelize.col('percentage')), 'DESC']]
    });

    const rankedStudents = ranks.map((item, index) => ({
      rank: index + 1,
      studentId: item.studentId,
      studentName: item.Student ? `${item.Student.firstName} ${item.Student.lastName}` : 'Lama garanayo',
      classId: item.Student ? item.Student.classId : null,
      totalObtained: item.getDataValue('totalObtained'),
      totalPossible: item.getDataValue('totalPossible'),
      averagePercentage: item.getDataValue('averagePercentage') 
        ? parseFloat(item.getDataValue('averagePercentage')).toFixed(2) 
        : '0.00'
    }));

    res.status(200).json(rankedStudents);
  } catch (error) {
    console.error('Cilad ka dhacday getStudentRanks:', error);
    res.status(500).json({ message: error.message });
  }
};