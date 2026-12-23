// models/SchoolUser.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/db'); 

const SchoolUser = sequelize.define('SchoolUser', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    firstName: {
        type: DataTypes.STRING,
        allowNull: false
    },
    middleName: {
        type: DataTypes.STRING,
        allowNull: true
    },
    lastName: {
        type: DataTypes.STRING,
        allowNull: false
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: { isEmail: true }
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false 
    },
    role: {
        type: DataTypes.ENUM(
            'admin', 
            'teacher', 
            'accountant', 
            'student', 
            'parent', 
            'director', 
            'super_user', 
            'head_teacher'
        ),
        defaultValue: 'student'
    },
    status: {
        type: DataTypes.ENUM('Active', 'Inactive'),
        defaultValue: 'Active'
    },
    schoolId: {
        type: DataTypes.STRING,
        allowNull: true 
    },
    photo: { // 🌟 Halkan ayaan ku darnay kaydinta jidka sawirka (Image Path)
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: ''
    }
}, {
    tableName: 'school_users', 
    timestamps: true
});

module.exports = SchoolUser;