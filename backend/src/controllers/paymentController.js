const { Payment, Student } = require('../models');

// 🟢 1. QABASHADA LACAGTA CUSUB (CREATE)
exports.collectPayment = async (req, res) => {
    try {
        let { studentId, feeType, monthOrTerm, amountDue, paidAmount, paymentMethod, transactionId } = req.body;

        // Validation: Hubi in xogta muhiimka ah ay soo dhamaystiran tahay
        if (!studentId || !feeType || amountDue === undefined || paidAmount === undefined || !paymentMethod) {
            return res.status(400).json({ success: false, message: 'Fadlan soo buuxi dhammaan meelaha muhiimka ah!' });
        }

        if (feeType === 'Month Fee') {
            feeType = 'Monthly Fee';
        }

        const due = parseFloat(amountDue) || 0;
        const paid = parseFloat(paidAmount) || 0;
        const remaining = due - paid;

        // Xisaabi Status-ka
        let status = 'Unpaid';
        if (remaining <= 0) {
            status = 'Paid';
        } else if (paid > 0) {
            status = 'Partial';
        }

        const receiptNo = `REC-${Math.floor(100000 + Math.random() * 900000)}`;

        const payment = await Payment.create({
            studentId,
            feeType,
            monthOrTerm: monthOrTerm || '',
            amountDue: due,
            paidAmount: paid,
            remainingAmount: remaining < 0 ? 0 : remaining,
            status,
            paymentMethod,
            transactionId: transactionId || '',
            receiptNo
        });

        return res.status(201).json({
            success: true,
            message: 'Lacag bixinta si guul leh ayaa loo kaydiyay! 💵✅',
            data: payment
        });

    } catch (error) {
        console.error('Error saving payment:', error);
        return res.status(500).json({ 
            success: false, 
            message: 'Cillad ayaa ka dhacday server-ka marka lacagta la kaydinayay!', 
            error: error.message 
        });
    }
};

// 🟢 2. SOO JIIDASHTA DHAMMAAN PAYMENTS (READ ALL)
exports.getAllPayments = async (req, res) => {
    try {
        const payments = await Payment.findAll({
            include: [
                {
                    model: Student,
                    as: 'Student', // Sida ku qeexan models/index.js
                    attributes: ['studentId', 'firstName', 'lastName', 'classId', 'shift']
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        return res.status(200).json({ success: true, data: payments });
    } catch (error) {
        console.error('Error fetching payments:', error);
        return res.status(500).json({ 
            success: false, 
            message: 'Waa la soo jiidi waayay xogta lacagaha!', 
            error: error.message 
        });
    }
};

// 🟢 3. WAX KA BEDDELKA LACAGTA (UPDATE)
exports.updatePayment = async (req, res) => {
    try {
        const { id } = req.params;
        let { feeType, monthOrTerm, amountDue, paidAmount, paymentMethod, transactionId } = req.body;

        const payment = await Payment.findByPk(id);
        if (!payment) {
            return res.status(404).json({ success: false, message: 'Xogta lacagtan ma maanta la helin!' });
        }

        if (feeType === 'Month Fee') {
            feeType = 'Monthly Fee';
        }

        const currentAmountDue = amountDue !== undefined ? parseFloat(amountDue) : parseFloat(payment.amountDue);
        const currentPaidAmount = paidAmount !== undefined ? parseFloat(paidAmount) : parseFloat(payment.paidAmount);

        const remaining = currentAmountDue - currentPaidAmount;
        
        let status = 'Unpaid';
        if (remaining <= 0) {
            status = 'Paid';
        } else if (currentPaidAmount > 0) {
            status = 'Partial';
        }

        await payment.update({
            feeType: feeType || payment.feeType,
            monthOrTerm: monthOrTerm !== undefined ? monthOrTerm : payment.monthOrTerm,
            amountDue: currentAmountDue,
            paidAmount: currentPaidAmount,
            remainingAmount: remaining < 0 ? 0 : remaining,
            status,
            paymentMethod: paymentMethod || payment.paymentMethod,
            transactionId: transactionId !== undefined ? transactionId : payment.transactionId
        });

        return res.status(200).json({
            success: true,
            message: 'Xogta lacagta si guul leh ayaa loo cusboonaysiiyay! ✏️✅',
            data: payment
        });

    } catch (error) {
        console.error('Error updating payment:', error);
        return res.status(500).json({ 
            success: false, 
            message: 'Cillad ayaa dhacday marka xogta la beddelayay!', 
            error: error.message 
        });
    }
};

// 🟢 4. TIRTIRIDA LACAGTA (DELETE)
exports.deletePayment = async (req, res) => {
    try {
        const { id } = req.params;

        const payment = await Payment.findByPk(id);
        if (!payment) {
            return res.status(404).json({ success: false, message: 'Maba jiro record-kan aad rabto inaad tirtirto!' });
        }

        await payment.destroy();

        return res.status(200).json({
            success: true,
            message: 'Lacag bixinta waa la tirtiray! 🗑️✅'
        });

    } catch (error) {
        console.error('Error deleting payment:', error);
        return res.status(500).json({ 
            success: false, 
            message: 'Cillad ayaa dhacday marka lacagta la tirtirayay!', 
            error: error.message 
        });
    }
};