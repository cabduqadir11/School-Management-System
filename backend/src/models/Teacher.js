// models/Teacher.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Teacher = sequelize.define('Teacher', {
    teacherID: {
        type: DataTypes.STRING,
        primaryKey: true,
        allowNull: false,
        unique: true
    },
    firstName: { type: DataTypes.STRING, allowNull: false },
    middleName: { type: DataTypes.STRING, allowNull: true },
    lastName: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false },
    password: {
        type: DataTypes.STRING,
        allowNull: true // Waa la buuxinayaa marka la abuuro ama login-ka koowaad
    },
    subject: { type: DataTypes.STRING, allowNull: false },
    phone: { type: DataTypes.STRING, allowNull: false },
    gender: { type: DataTypes.STRING, defaultValue: 'Male' },
    address: { type: DataTypes.STRING, allowNull: false },
    qualification: { type: DataTypes.STRING, allowNull: false },
    joiningDate: { type: DataTypes.DATEONLY, allowNull: false },
    salary: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    shift: {
        type: DataTypes.STRING,
        defaultValue: 'Morning',
        allowNull: false
    },
    status: { type: DataTypes.STRING, defaultValue: 'Active' },
    image: { type: DataTypes.STRING, allowNull: true }
});

module.exports = Teacher;