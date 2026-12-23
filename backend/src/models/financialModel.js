const { DataTypes } = require('sequelize');
const sequelize = require('../config/db'); // Qaabka DB connection-kaaga

// 1. Transaction Model (Dakhliga / Income & Fees)
const Transaction = sequelize.define('Transaction', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        get() {
            const value = this.getDataValue('amount');
            return value === null ? 0 : parseFloat(value);
        }
    },
    type: {
        type: DataTypes.ENUM('INCOME', 'FEE'),
        defaultValue: 'INCOME'
    },
    category: {
        type: DataTypes.STRING,
        defaultValue: 'Tuition Fee'
    },
    date: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'transactions',
    timestamps: true
});

// 2. Expense Model (Kharashadka / Expenses)
const Expense = sequelize.define('Expense', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        get() {
            const value = this.getDataValue('amount');
            return value === null ? 0 : parseFloat(value);
        }
    },
    category: {
        type: DataTypes.STRING,
        defaultValue: 'General'
    },
    date: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'expenses',
    timestamps: true
});

// Export labada models-ba
module.exports = {
    Transaction,
    Expense
};