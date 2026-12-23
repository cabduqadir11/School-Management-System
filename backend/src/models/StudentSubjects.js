// models/StudentSubjects.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const StudentSubjects = sequelize.define('StudentSubjects', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    studentId: {
        type: DataTypes.STRING, // 👈 Halkan ayaan qasab uga dhignay STRING si uu u waafaqo 20250010
        allowNull: false,
        references: {
            model: 'Students',
            key: 'studentId'
        }
    },
    subjectId: {
        type: DataTypes.INTEGER, // Kani waa ID-ga caadiga ah ee Maaddada
        allowNull: false,
        references: {
            model: 'Subjects',
            key: 'id'
        }
    }
});

module.exports = StudentSubjects;