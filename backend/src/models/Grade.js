const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Grade = sequelize.define('Grade', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  gradeName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  minPercentage: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  maxPercentage: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  remarks: {
    type: DataTypes.STRING,
    allowNull: true
  }
});

module.exports = Grade;