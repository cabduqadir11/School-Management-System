const { Student, Teacher, Class } = require('../models');

// Warbixinta Ardayda
const getStudentReport = async (req, res) => {
  try {
    // Soo qaado dhammaan fasallada si aan ugu dhisno khariidad (Lookup Map)
    const classes = await Class.findAll();
    const classMap = {};
    classes.forEach(c => {
      // Hubinta magacyada suurtogalka ah ee miiska Class-ka
      classMap[c.id] = c.className || c.name || c.title || '—';
    });

    const { count, rows } = await Student.findAndCountAll({
      attributes: ['studentId', 'firstName', 'lastName', 'gender', 'classId', 'phone', 'status', 'createdAt']
    });

    const formattedData = rows.map(student => {
      let className = '—';
      if (student.classId && classMap[student.classId]) {
        className = classMap[student.classId];
      }

      return {
        id: student.studentId,
        full_name: `${student.firstName} ${student.lastName}`,
        gender: student.gender,
        class_name: className,
        phone: student.phone,
        status: student.status,
        created_at: student.createdAt
      };
    });

    res.status(200).json({
      success: true,
      total: count,
      data: formattedData
    });
  } catch (err) {
    console.error('Error fetching student report:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// Warbixinta Macallimiinta
const getTeacherReport = async (req, res) => {
  try {
    const { count, rows } = await Teacher.findAndCountAll({
      attributes: ['teacherID', 'firstName', 'lastName', 'phone', 'subject', 'joiningDate', 'status']
    });

    const formattedData = rows.map(teacher => ({
      id: teacher.teacherID,
      full_name: `${teacher.firstName} ${teacher.lastName}`,
      subject: teacher.subject,
      phone: teacher.phone,
      start_date: teacher.joiningDate,
      status: teacher.status
    }));

    res.status(200).json({
      success: true,
      total: count,
      data: formattedData
    });
  } catch (err) {
    console.error('Error fetching teacher report:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = {
  getStudentReport,
  getTeacherReport
};