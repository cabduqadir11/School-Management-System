// models/ClassSchedule.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/db'); 

const ClassSchedule = sequelize.define('ClassSchedule', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    shift: {
        type: DataTypes.ENUM('Morning', 'Noon', 'Afternoon', 'Evening'), 
        allowNull: false,
        defaultValue: 'Morning'
    },
    classId: {
        type: DataTypes.UUID, // Waa sax (Class.js id waa UUID)
        allowNull: false
    },
    subjectId: {
        type: DataTypes.INTEGER, // Waa sax (Subject.js id waa INTEGER)
        allowNull: false
    },
    teacherId: {
        type: DataTypes.STRING, // 👈 FIX: Waxaa loo beddelay STRING si uu u la mid noqdo Teacher.js (teacherID)!
        allowNull: false
    }
}, {
    timestamps: true,
    tableName: 'ClassSchedules'
});

module.exports = ClassSchedule;