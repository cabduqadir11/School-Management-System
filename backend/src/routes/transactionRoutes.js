const express = require('express');
const router = express.Router();
const {
    getTransactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    getPaidToday,
    getSummary
} = require('../controllers/transactionController');

// 🔴 Waa kuwan jidodka saxda ah:
// transactionRoutes.js

router.get('/', getTransactions); 
router.get('/all', getTransactions); 

// Ka dhig sidaan si ay u wada shaqeeyaan labada dhinac:
router.post('/', addTransaction); 
router.post('/add', addTransaction); 		// <-- Ku dar kani

router.put('/:id', updateTransaction); 
router.put('/update/:id', updateTransaction); 	// <-- Ku dar kani

router.delete('/:id', deleteTransaction); 
router.delete('/delete/:id', deleteTransaction); // <-- Ku dar kani

router.get('/paid-today', getPaidToday); 
router.get('/summary', getSummary); 

module.exports = router;