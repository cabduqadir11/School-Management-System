const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const ClassRoutine = sequelize.define('ClassRoutine', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    dayOfWeek: { 
        type: DataTypes.ENUM('Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'), 
        allowNull: false 
    },
    startTime: { type: DataTypes.TIME, allowNull: false }, 
    endTime: { type: DataTypes.TIME, allowNull: false },   
    periodNumber: { type: DataTypes.INTEGER } 
});

module.exports = ClassRoutine;