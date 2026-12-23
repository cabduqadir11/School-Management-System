const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Attendance = sequelize.define('Attendance', {
    id: {
  type: DataTypes.INTEGER,
  primaryKey: true,
  autoIncrement: true
},
    date: {
        type: DataTypes.DATEONLY, // Waxay kaydisaa kaliya taariikhda "YYYY-MM-DD"
        allowNull: false
    },
    classId: {
        type: DataTypes.UUID, // Xiriirka fasalka la xaadiriyey maalintaas
        allowNull: true
    },
    shift: {
  type: DataTypes.STRING,
  allowNull: true

    },
    userId: {
        type: DataTypes.STRING, // Waxay noqon kartaa studentId ama teacherId
        allowNull: false
    },
    userType: {
        type: DataTypes.ENUM('student', 'teacher'), // Kala soocidda
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM('Present', 'Absent', 'Late'),
        defaultValue: 'Present',
        allowNull: false
    },
    reason: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: ''
    }
});

module.exports = Attendance;