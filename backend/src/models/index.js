// backend/src/models/index.js
const sequelize = require('../config/db'); 

// 1. IMPORT ALL MODELS (Waxa la tirtiray User-kii duugga ahaa ee shaqayn waayay)
const SchoolUser = require('./SchoolUser');
const Student = require('./Student');
const Teacher = require('./Teacher');
const Class = require('./Class');
const Parent = require('./Parent');
const Subject = require('./Subject');
const ClassSchedule = require('./ClassSchedule');
const Assignment = require('./Assignment');
const ClassRoutine = require('./ClassRoutine'); 
const ClassSubject = require('./ClassSubject');
const Payment = require('./Payment');
const Transaction = require('./Transaction');

// 🟢 MARK & GRADE MODELS
const Mark = require('./Mark'); // Hubi in magaca faylku uu yahay Mark.js ama mark.js sida uu kugu jiro
const Grade = require('./Grade'); 

// 🔴 EXAMINATION MODULE MODELS
const ExamRoom = require('./ExamRoom');
const ExamRoomAdjustment = require('./ExamRoomAdjustment');

// 📅 EVENT MODULE MODEL
const Event = require('./eventModel'); 

// =======================================================
// ---- XIRIIROADA (ASSOCIATIONS) ----
// =======================================================

// 1. Class & Student
Class.hasMany(Student, { foreignKey: 'classId', sourceKey: 'id', constraints: false });
Student.belongsTo(Class, { foreignKey: 'classId', targetKey: 'id', as: 'Class', constraints: false });

// 2. Parent & Student
Parent.hasMany(Student, { foreignKey: 'parentId', sourceKey: 'id', as: 'children', constraints: false });
Student.belongsTo(Parent, { foreignKey: 'parentId', targetKey: 'id', as: 'parentInfo', constraints: false });

// 3. ClassSubject Associations
Class.hasMany(ClassSubject, { foreignKey: 'classId' });
ClassSubject.belongsTo(Class, { foreignKey: 'classId', as: 'Class' });

Subject.hasMany(ClassSubject, { foreignKey: 'subjectId' });
ClassSubject.belongsTo(Subject, { foreignKey: 'subjectId', as: 'Subject' });

Teacher.hasMany(ClassSubject, { foreignKey: 'teacherId', sourceKey: 'teacherID' });
ClassSubject.belongsTo(Teacher, { foreignKey: 'teacherId', targetKey: 'teacherID', as: 'Teacher' });

// 4. Assignment & ClassSubject
ClassSubject.hasMany(Assignment, { foreignKey: 'classSubjectId' });
Assignment.belongsTo(ClassSubject, { foreignKey: 'classSubjectId', as: 'ClassSubject' });

// 5. Subject & Teacher
Teacher.hasMany(Subject, { foreignKey: 'teacherId', sourceKey: 'teacherID', as: 'subjects', constraints: false });
Subject.belongsTo(Teacher, { foreignKey: 'teacherId', targetKey: 'teacherID', as: 'teacherInfo', constraints: false });

// 6. Student & Subject (Many-to-Many Junction Table)
Student.belongsToMany(Subject, { 
    through: 'StudentSubjects', 
    foreignKey: 'studentId', 
    otherKey: 'subjectId',
    as: 'subjects',
    constraints: false 
});
Subject.belongsToMany(Student, { 
    through: 'StudentSubjects', 
    foreignKey: 'subjectId', 
    otherKey: 'studentId',
    as: 'students',
    constraints: false 
});

// 7. ClassSchedule Associations
Class.hasMany(ClassSchedule, { foreignKey: 'classId', constraints: false });
ClassSchedule.belongsTo(Class, { foreignKey: 'classId', constraints: false });

Subject.hasMany(ClassSchedule, { foreignKey: 'subjectId', constraints: false });
ClassSchedule.belongsTo(Subject, { foreignKey: 'subjectId', constraints: false });

Teacher.hasMany(ClassSchedule, { foreignKey: 'teacherId', sourceKey: 'teacherID', constraints: false });
ClassSchedule.belongsTo(Teacher, { foreignKey: 'teacherId', targetKey: 'teacherID', constraints: false });

// 8. ClassRoutine Associations
Class.hasMany(ClassRoutine, { foreignKey: 'classId', as: 'Routines', constraints: false });
ClassRoutine.belongsTo(Class, { foreignKey: 'classId', as: 'Class', constraints: false });

Subject.hasMany(ClassRoutine, { foreignKey: 'subjectId', as: 'Routines', constraints: false });
ClassRoutine.belongsTo(Subject, { foreignKey: 'subjectId', as: 'Subject', constraints: false });

// 9. Student & Payment
Student.hasMany(Payment, { 
    foreignKey: 'studentId', 
    sourceKey: 'studentId', 
    constraints: false 
});
Payment.belongsTo(Student, { 
    foreignKey: 'studentId', 
    targetKey: 'studentId', 
    as: 'Student', 
    constraints: false 
});

// 10. Payment & Class
Class.hasMany(Payment, { 
    foreignKey: 'classId', 
    constraints: false 
});
Payment.belongsTo(Class, { 
    foreignKey: 'classId', 
    as: 'Class', 
    constraints: false 
});

// 11. Transaction & Payment
Payment.hasMany(Transaction, { foreignKey: 'paymentId', constraints: false });
Transaction.belongsTo(Payment, { foreignKey: 'paymentId', as: 'paymentInfo', constraints: false });

// 12. ExamRoomAdjustment Associations
ExamRoom.hasMany(ExamRoomAdjustment, { foreignKey: 'roomId', constraints: false });
ExamRoomAdjustment.belongsTo(ExamRoom, { foreignKey: 'roomId', as: 'room', constraints: false });

Student.hasMany(ExamRoomAdjustment, { 
    foreignKey: 'studentId', 
    sourceKey: 'studentId', 
    constraints: false 
});
ExamRoomAdjustment.belongsTo(Student, { 
    foreignKey: 'studentId', 
    targetKey: 'studentId', 
    as: 'student', 
    constraints: false 
});

// 13. MARK ASSOCIATIONS
Student.hasMany(Mark, { foreignKey: 'studentId', constraints: false });
Mark.belongsTo(Student, { foreignKey: 'studentId', constraints: false });

Subject.hasMany(Mark, { foreignKey: 'subjectId', constraints: false });
Mark.belongsTo(Subject, { foreignKey: 'subjectId', constraints: false });

// =======================================================
// ---- EXPORT ----
// =======================================================
module.exports = {
    sequelize,
    SchoolUser, // Waxaa la geliyey SchoolUser halkii User la saari lahaa
    Student,
    Teacher,
    Class,
    Parent,
    Subject,
    ClassSchedule,
    Assignment,
    ClassRoutine,
    ClassSubject,
    Payment,
    Transaction,
    ExamRoom,
    ExamRoomAdjustment,
    Mark,
    Grade,
    Event 
};