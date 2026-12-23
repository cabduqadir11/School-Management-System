const express = require('express');
const router = express.Router();
const financeController = require('../controllers/financeController');
const transactionController = require('../controllers/transactionController');

// 1. Helper u gaar ah Finance Controller
const asyncHandlerFinance = (fnName) => {
    if (typeof financeController[fnName] !== 'function') {
        console.error(`❌ VEST WARNING: Controller function "${fnName}" is missing in financeController!`);
        return (req, res) => res.status(500).json({ 
            success: false, 
            message: `Function ${fnName} is undefined in financeController.` 
        });
    }
    return financeController[fnName];
};

// 2. Helper u gaar ah Transaction Controller
const asyncHandlerTransaction = (fnName) => {
    if (!transactionController || typeof transactionController[fnName] !== 'function') {
        console.error(`❌ VEST WARNING: Controller function "${fnName}" is missing in transactionController!`);
        return (req, res) => res.status(500).json({ 
            success: false, 
            message: `Function ${fnName} is undefined in transactionController.` 
        });
    }
    return transactionController[fnName];
};

// ==========================================
// 🔴 FINANCE & TRANSACTIONS ROUTES
// ==========================================

// Fees & Sync Route
router.get('/paid-today', asyncHandlerTransaction('getPaidToday'));

// Fees Report Routes (Waxay ka yimaadaan financeController)
router.get('/fees-report', asyncHandlerFinance('getFeesReport'));
router.delete('/payments/:id', asyncHandlerFinance('deletePayment'));

// Transactions Routes (Waxay ka yimaadaan transactionController)
router.get('/transactions', asyncHandlerTransaction('getTransactions'));
router.post('/expenses', asyncHandlerTransaction('addExpenseTransaction'));
router.put('/transactions/:id', asyncHandlerTransaction('updateTransaction'));
router.delete('/transactions/:id', asyncHandlerTransaction('deleteTransaction'));

// Accountant Summary Route (Wuxuu ka yimaadaa financeController)
router.get('/summary', asyncHandlerFinance('getAccountantSummary'));

module.exports = router;