// models/Subject.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Subject = sequelize.define('Subject', {
    id: { 
        type: DataTypes.INTEGER, // 🚀 FIX: Waxaan ka dhignay INTEGER maadaama 5 iyo 90 ay soo dhacayaan!
        autoIncrement: true,
        primaryKey: true 
    },
    subjectName: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true 
    },
    subjectCode: {
        type: DataTypes.STRING,
        allowNull: true 
    },
    subjectType: {
        type: DataTypes.ENUM('Core', 'Elective'),
        allowNull: false,
        defaultValue: 'Core' 
    }
});

Subject.associate = (models) => {
    if (models.Student) {
        Subject.belongsToMany(models.Student, { 
            through: 'StudentSubjects', 
            foreignKey: 'subjectId', 
            as: 'subjectStudents', 
            constraints: false 
        });
    }
    if (models.Class) {
        Subject.belongsToMany(models.Class, { 
            through: 'ClassSubjects', 
            foreignKey: 'subjectId',
            as: 'subjectClasses' 
        });
    }
};

module.exports = Subject;