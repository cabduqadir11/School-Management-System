const { Payment, Student, Class, Transaction } = require('../models');
const { Op } = require('sequelize');

// ==========================================
// 🟢 1. FEES REPORT CONTROLLER
// ==========================================
exports.getFeesReport = async (req, res) => {
    try {
        const { classId, startDate, endDate, status } = req.query;

        let paymentWhere = {};

        if (startDate && endDate) {
            const start = new Date(startDate);
            start.setHours(0, 0, 0, 0); 
            
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999); 

            paymentWhere.createdAt = {
                [Op.between]: [start, end]
            };
        }

        let studentWhere = {};
        if (classId && classId !== 'all' && classId !== '' && classId !== 'undefined') {
            const uuidRegex = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
            
            if (uuidRegex.test(classId)) {
                studentWhere.classId = classId;
            } else {
                console.warn(`Warning: Received non-UUID classId filter: "${classId}"`);
            }
        }

        const isClassFiltered = Object.keys(studentWhere).length > 0;

        const payments = await Payment.findAll({
            where: paymentWhere,
            include: [
                { 
                    model: Student, 
                    as: 'Student', 
                    where: isClassFiltered ? studentWhere : undefined, 
                    required: isClassFiltered,
                    attributes: ['studentId', 'firstName', 'lastName', 'classId', 'phone'], 
                    include: [
                        { 
                            model: Class, 
                            as: 'Class', 
                            attributes: ['id', 'className'] 
                        }
                    ]
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        let totalExpected = 0;
        let totalCollected = 0;
        let totalRemaining = 0;

        const formattedPayments = [];

        for (let p of payments) {
            const raw = p.get({ plain: true });

            if (!raw.Student) continue;

            const due = Number(raw.amount_due ?? raw.amountDue ?? 0);
            const paid = Number(raw.paid_amount ?? raw.paidAmount ?? 0);
            const remaining = Number(raw.remaining_amount ?? raw.remainingAmount ?? (due - paid > 0 ? due - paid : 0));

            let paymentStatus = 'unpaid';
            if (paid >= due && due > 0) {
                paymentStatus = 'paid';
            } else if (paid > 0) {
                paymentStatus = 'partial';
            }

            if (status && status !== 'all' && status !== 'All') {
                const lowerStatus = status.toLowerCase();
                let isMatch = false;

                if (lowerStatus === 'active' && paymentStatus === 'paid') isMatch = true;
                else if (lowerStatus === 'inactive' && paymentStatus !== 'paid') isMatch = true;
                else if (lowerStatus === paymentStatus) isMatch = true;
                else if (lowerStatus === 'unpaid' && paymentStatus === 'unpaid') isMatch = true;
                else if (lowerStatus === 'partial' && paymentStatus === 'partial') isMatch = true;

                if (!isMatch) {
                    continue;
                }
            }

            totalExpected += due;
            totalCollected += paid;
            totalRemaining += remaining;

            const st = raw.Student;
            const firstName = st.firstName || st.first_name || '';
            const lastName = st.lastName || st.last_name || '';
            const fullName = `${firstName} ${lastName}`.trim() || 'Arday aan la aqoon';
            
            // 🟢 Halkan waxaan ka soo saaraynaa magaca iyo ID-ga fasalka si sax ah
            const classObj = st.Class || st.classInfo || {};
            const classRealId = classObj.id || st.classId || '';
            const className = classObj.className || 'N/A';
            const studentPhone = st.phone || 'N/A';

            formattedPayments.push({
                id: raw.id,
                receiptNo: raw.receipt_no || raw.receiptNo || 'N/A',
                feeType: raw.fee_type || raw.feeType || 'Tuition',
                amountDue: due,
                paidAmount: paid,
                remainingAmount: remaining,
                status: paymentStatus,
                paymentDate: raw.payment_date || raw.paymentDate || raw.createdAt,
                studentName: fullName,
                className: className,
                classId: classRealId, // 🟢 Waxaa loo dhiibayaa frontend-ka si uusan u lumin
                phone: studentPhone,
                Student: {
                    studentId: st.studentId,
                    firstName: firstName,
                    lastName: lastName,
                    fullName: fullName,
                    className: className,
                    classId: classRealId, // 🟢 Halkanna waa la mid si Report Module u helo
                    Class: {
                        id: classRealId,
                        classId: classRealId,
                        className: className
                    },
                    phone: studentPhone
                }
            });
        }

        res.status(200).json({
            success: true,
            summary: {
                totalExpected,
                totalCollected,
                totalRemaining,
                collectionRate: totalExpected > 0 ? Number(((totalCollected / totalExpected) * 100).toFixed(1)) : 0
            },
            data: formattedPayments
        });
    } catch (error) {
        console.error("Fees Report Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// 🗑️ DELETE Payment
exports.deletePayment = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await Payment.destroy({ where: { id } });

        if (!deleted) {
            return res.status(404).json({ success: false, message: 'Bixintan (Payment) la ma helin!' });
        }

        res.status(200).json({ success: true, message: 'Bixinta waa la tirtiray! 🗑️' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ==========================================
// 🟡 2. TRANSACTIONS CONTROLLER
// ==========================================
exports.getTransactions = async (req, res) => {
    try {
        const transactions = await Transaction.findAll({
            order: [['createdAt', 'DESC']]
        });
        res.status(200).json({ success: true, data: transactions });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const addExpenseTransaction = async (req, res) => {
    try {
        const { category, amount, paymentMethod, invoiceNo, description, date } = req.body;

        const newExpense = await Transaction.create({
            type: 'expense',
            category,
            amount: Number(amount),
            paymentMethod: paymentMethod || 'EVC Plus',
            invoiceNo: invoiceNo || `EXP-${Date.now().toString().slice(-5)}`,
            description: description || '',
            createdAt: date ? new Date(date) : new Date()
        });

        res.status(201).json({ success: true, message: 'Expense Recorded Successfully!', data: newExpense });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.addExpenseTransaction = addExpenseTransaction;
exports.createExpense = addExpenseTransaction;

// ✏️ B. UPDATE Transaction
exports.updateTransaction = async (req, res) => {
    try {
        const { id } = req.params;
        const { category, amount, paymentMethod, invoiceNo, description, type } = req.body;

        const transaction = await Transaction.findByPk(id);
        if (!transaction) {
            return res.status(404).json({ success: false, message: 'Transaction-kan la ma helin!' });
        }

        await transaction.update({
            category: category !== undefined ? category : transaction.category,
            amount: amount !== undefined ? Number(amount) : transaction.amount,
            paymentMethod: paymentMethod !== undefined ? paymentMethod : transaction.paymentMethod,
            invoiceNo: invoiceNo !== undefined ? invoiceNo : transaction.invoiceNo,
            description: description !== undefined ? description : transaction.description,
            type: type !== undefined ? type : transaction.type
        });

        res.status(200).json({ success: true, message: 'Transaction-ka waa la cusboonaysiiyay! ✏️', data: transaction });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 🗑️ C. DELETE Transaction
exports.deleteTransaction = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await Transaction.destroy({ where: { id } });

        if (!deleted) {
            return res.status(404).json({ success: false, message: 'Transaction-kan la ma helin!' });
        }

        res.status(200).json({ success: true, message: 'Transaction-ka waa la tirtiray! 🗑️' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ==========================================
// 🔵 3. ACCOUNTANT PANEL SUMMARY
// ==========================================
exports.getAccountantSummary = async (req, res) => {
    try {
        const transactions = await Transaction.findAll();

        let totalIncome = 0;
        let totalExpense = 0;

        const paymentMethodBreakdown = {
            'EVC Plus': 0,
            'Cash': 0,
            'Zaad': 0,
            'Sahal': 0,
            'E-Dahab': 0,
            'Bank Transfer': 0
        };

        transactions.forEach(t => {
            const amt = Number(t.amount || 0);
            const method = t.paymentMethod || 'Other';

            if (t.type === 'income') {
                totalIncome += amt;
                paymentMethodBreakdown[method] = (paymentMethodBreakdown[method] || 0) + amt;
            } else if (t.type === 'expense') {
                totalExpense += amt;
            }
        });

        res.status(200).json({
            success: true,
            summary: {
                totalIncome,
                totalExpense,
                netProfit: totalIncome - totalExpense,
                paymentMethodBreakdown
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};