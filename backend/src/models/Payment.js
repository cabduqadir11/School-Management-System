const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Payment = sequelize.define('Payment', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    studentId: {
        type: DataTypes.STRING,
        allowNull: false,
        field: 'student_id',
        references: {
            model: 'Students', // 👈 FIX: Waxaa loo beddelay 'Students' si uu ula matches-garo PostgreSQL table name-ka
            key: 'studentId'   // 👈 FIX: Primary key-ga rasmiga ah ee Student.js waa 'studentId'
        }
    },
    classId: { // 👈 FIX: Waa lagu daray sababtoo ah index.js dhexdiisa xiriir ayaa ku jira (Class.hasMany(Payment))
        type: DataTypes.UUID,
        allowNull: true,
        field: 'class_id'
    },
    feeType: {
        type: DataTypes.ENUM(
            'Month Fee', 
            'Monthly Fee', 
            'Tuition', 
            'Exam', 
            'Exam Fee', 
            'ID Card', 
            'Registration', 
            'Registration Fee', 
            'Transport', 
            'Other'
        ),
        allowNull: false,
        defaultValue: 'Monthly Fee',
        field: 'fee_type'
    },
    monthOrTerm: {
        type: DataTypes.STRING,
        defaultValue: '',
        field: 'month_or_term'
    },
    amountDue: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        field: 'amount_due'
    },
    paidAmount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        field: 'paid_amount'
    },
    remainingAmount: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0.00,
        field: 'remaining_amount'
    },
    status: {
        type: DataTypes.ENUM('Paid', 'Partial', 'Unpaid'),
        defaultValue: 'Unpaid'
    },
    paymentMethod: {
        type: DataTypes.ENUM('EVC Plus', 'Zaad', 'Edahab', 'E-Dahab', 'Sahal', 'Cash', 'Bank Transfer'),
        allowNull: false,
        field: 'payment_method'
    },
    transactionId: {
        type: DataTypes.STRING,
        defaultValue: '',
        field: 'transaction_id'
    },
    receiptNo: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        field: 'receipt_no'
    },
    paymentDate: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
        field: 'payment_date'
    }
}, {
    tableName: 'payments',
    timestamps: true,
    underscored: true
});

module.exports = Payment;