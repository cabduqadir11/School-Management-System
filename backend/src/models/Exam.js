const { DataTypes } = require('sequelize');
const sequelize = require('../config/db'); // Habayso dariiqa DB-gaaga

const Exam = sequelize.define('Exam', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false // Tusaale: Midterm 2026, Final Exam 2026
  },
  term: {
    type: DataTypes.STRING,
    allowNull: false // Tusaale: Term 1, Term 2
  },
  academicYear: {
    type: DataTypes.STRING,
    allowNull: false // Tusaale: 2025-2026
  },
  startDate: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  endDate: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('Pending', 'Active', 'Completed'),
    defaultValue: 'Pending'
  }
}, {
  timestamps: true
});

module.exports = Exam;