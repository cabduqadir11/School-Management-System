const { DataTypes } = require('sequelize');
const sequelize = require('../config/db'); // Beddel jidka (path) DB Config-gaaga Sequelize

const Transaction = sequelize.define('Transaction', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    type: {
        type: DataTypes.ENUM('income', 'expense'),
        allowNull: false
    },
    category: {
        type: DataTypes.STRING(100),
        allowNull: false // e.g., 'Student Fee', 'Salaries', 'Rent', 'Utilities', 'Stationery'
    },
    amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    paymentMethod: {
        type: DataTypes.ENUM('EVC Plus', 'Cash', 'Zaad', 'Sahal', 'E-Dahab', 'Bank Transfer'),
        defaultValue: 'EVC Plus',
        field: 'payment_method'
    },
    paymentId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        field: 'payment_id',
        references: {
            model: 'payments', // Magaca table-ka Payments
            key: 'id'
        }
    },
    invoiceNo: {
        type: DataTypes.STRING(50),
        allowNull: true,
        field: 'invoice_no'
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'transactions',
    timestamps: true, // Waxay si auto ah u bixinaysaa createdAt iyo updatedAt
    underscored: true
});

module.exports = Transaction;