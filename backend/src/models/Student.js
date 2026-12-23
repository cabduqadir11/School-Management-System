// models/Student.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Student = sequelize.define('Student', {
    studentId: { 
        type: DataTypes.STRING, 
        primaryKey: true,
        allowNull: false,
        unique: true
    },
    firstName: {
        type: DataTypes.STRING,
        allowNull: false
    },
    lastName: {
        type: DataTypes.STRING,
        allowNull: false
    },
    email: {
        type: DataTypes.STRING,
        allowNull: true, // 🟢 Halkan waxaa laga dhigay true si uusan u qasbin email
        unique: true,
        validate: { 
            isEmail: {
                msg: "Fadlan gali email sax ah sxb!"
            }
        }
    },
    password: {
        type: DataTypes.STRING,
        allowNull: true // 🟢 Laga dhigay true haddii uusan password lahayn xilliga diiwaangelinta
    },
    dateOfBirth: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: DataTypes.NOW 
    },
    gender: {
        type: DataTypes.ENUM('Male', 'Female'),
        allowNull: false
    },
    phone: {
        type: DataTypes.STRING,
        allowNull: true
    },
    address: {
        type: DataTypes.STRING,
        allowNull: true
    },
    shift: {
        type: DataTypes.ENUM('Morning', 'Noon', 'Afternoon', 'Evening'), 
        allowNull: false,
        defaultValue: 'Morning'
    },
    photo: {
        type: DataTypes.STRING,
        allowNull: true
    },
    status: {
        type: DataTypes.ENUM('Active', 'Inactive'),
        defaultValue: 'Active'
    },
    parentId: {
        type: DataTypes.UUID,
        allowNull: true, 
        constraints: false
    },
    classId: {
        type: DataTypes.UUID,
        allowNull: true,
        constraints: false
    }
}, {
    tableName: 'Students', 
    timestamps: true
});

Student.associate = (models) => {
    Student.belongsTo(models.Parent, { foreignKey: 'parentId', as: 'parentInfo', constraints: false });
    Student.belongsTo(models.Class, { foreignKey: 'classId', as: 'classInfo', constraints: false });
    
    Student.belongsToMany(models.Subject, { 
        through: 'StudentSubjects', 
        foreignKey: 'studentId', 
        as: 'subjects', 
        constraints: false 
    });
};

module.exports = Student;