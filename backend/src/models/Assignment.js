const { DataTypes } = require('sequelize');
const sequelize = require('../config/db'); 

const Assignment = sequelize.define('Assignment', {
    assignmentId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    classSubjectId: {
        type: DataTypes.INTEGER, 
        allowNull: false
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    dueDate: {
        type: DataTypes.DATE,
        allowNull: false
    },
    maxPoints: { // 🎯 Kani waa magaca saxda ah ee database-ka sxb!
        type: DataTypes.INTEGER,
        defaultValue: 0 // Waxaan ka dhignay 0 sidii aad rabtay sxb
    },
    fileUrl: {
        type: DataTypes.STRING, 
        allowNull: true
    }
});

// 🔥 HALKAN WAXAAN KU DARNAY XIRIIRKA UU BACKEND-KU RAADINAYO
Assignment.associate = (models) => {
    Assignment.belongsTo(models.ClassSubject, { foreignKey: 'classSubjectId', as: 'ClassSubject' });
};

module.exports = Assignment;