const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const ExamRoomAdjustment = sequelize.define('ExamRoomAdjustment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  examId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'exam_id'
  },
  roomId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'room_id'
  },
  studentId: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'student_id',
    references: {
      model: 'Students',
      key: 'studentId'
    }
  },
  seatNumber: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'seat_number'
  },
  remarks: {
    type: DataTypes.STRING,
    allowNull: true
  }
}, {
  tableName: 'exam_room_adjustments',
  timestamps: true,
  underscored: true
});

ExamRoomAdjustment.associate = (models) => {
  ExamRoomAdjustment.belongsTo(models.Student, {
    foreignKey: 'studentId',
    targetKey: 'studentId',
    as: 'student',
    constraints: false
  });
  
  ExamRoomAdjustment.belongsTo(models.ExamRoom, {
    foreignKey: 'roomId',
    targetKey: 'id',
    as: 'room',
    constraints: false
  });
};

module.exports = ExamRoomAdjustment;