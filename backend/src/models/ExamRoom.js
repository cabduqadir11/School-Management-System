const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const ExamRoom = sequelize.define('ExamRoom', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  roomName: {
    type: DataTypes.STRING,
    allowNull: false // Tusaale: Room 101, Lab A, Main Hall
  },
  capacity: {
    type: DataTypes.INTEGER,
    allowNull: false // Tirada ardayda uu qaadi karo (tusaale: 30)
  },
  buildingBlock: {
    type: DataTypes.STRING,
    allowNull: true // Tusaale: Block A, Main Campus
  },
  status: {
    type: DataTypes.ENUM('Available', 'Full', 'Maintenance'),
    defaultValue: 'Available'
  }
}, {
  timestamps: true
});

module.exports = ExamRoom;