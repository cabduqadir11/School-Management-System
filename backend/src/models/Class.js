// models/Class.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Class = sequelize.define('Class', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    className: { type: DataTypes.STRING, allowNull: false, unique: 'compositeIndex' },
    shift: { type: DataTypes.ENUM('Morning', 'Noon', 'Afternoon', 'Evening'), allowNull: false, unique: 'compositeIndex' },
    section: { type: DataTypes.STRING, allowNull: false, unique: 'compositeIndex' }, // Tusaale: A, B, C
    roomNumber: { type: DataTypes.STRING }
});

module.exports = Class;