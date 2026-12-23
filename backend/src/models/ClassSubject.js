const { DataTypes } = require('sequelize');
const sequelize = require('../config/db'); 

const ClassSubject = sequelize.define('ClassSubject', {
    classSubjectId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    classId: {
        type: DataTypes.UUID, 
        allowNull: false
    },
    subjectId: {
        type: DataTypes.INTEGER, 
        allowNull: false
    },
    teacherId: {
        type: DataTypes.STRING, // 🌟 HALKAN WAA LA BEDDELAY SXB! Waxaa laga dhigay STRING
        allowNull: false
    },
    shift: { type: DataTypes.STRING, allowNull: false },
    section: { type: DataTypes.STRING, allowNull: false },
    roomNumber: { type: DataTypes.STRING, allowNull: false },
    academicYear: { type: DataTypes.STRING, allowNull: false }
});

module.exports = ClassSubject;