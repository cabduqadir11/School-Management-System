const express = require('express');
const router = express.Router();
const { 
    collectPayment, 
    getAllPayments, 
    updatePayment, 
    deletePayment 
} = require('../controllers/paymentController');

// 1. Qabashada lacagta cusub (CREATE)
router.post('/collect', collectPayment);

// 2. Soo jiidashada dhammaan lacagaha (READ)
router.get('/all', getAllPayments);

// 3. Wax ka beddelka lacagta (UPDATE)
router.put('/update/:id', updatePayment);

// 4. Tirtirida lacagta (DELETE)
router.delete('/delete/:id', deletePayment);

module.exports = router;