const Transaction = require('../models/transactionModel');

// 1. Soo xee dhammaan Transactions
const getTransactions = async (req, res) => {
    try {
        const transactions = await Transaction.findAll({
            order: [['date', 'DESC'], ['id', 'DESC']],
            raw: true
        });
        
        const formatted = transactions.map(t => ({
            ...t,
            type: t.type ? t.type.toUpperCase() : 'INCOME',
            paymentMethod: t.paymentMethod || t.payment_method || 'Cash'
        }));

        res.status(200).json({ success: true, data: formatted });
    } catch (error) {
        console.error("Error fetching transactions:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// 2. Transaction Cusub ku dar
const addTransaction = async (req, res) => {
    try {
        const { title, amount, type, category, date, paymentMethod, notes, description } = req.body;
        
        if (!title || !amount || !type || !category) {
            return res.status(400).json({ 
                success: false, 
                message: 'Fadlan buuxi title, amount, type, iyo category.' 
            });
        }

        const dbType = type.toLowerCase().trim(); 

        const newTransaction = await Transaction.create({
            title,
            amount: parseFloat(amount),
            type: dbType, 
            category,
            paymentMethod: paymentMethod || 'Cash',
            date: date || new Date().toISOString().split('T')[0],
            description: description || notes || ''
        });

        const plainResponse = newTransaction.get({ plain: true });
        plainResponse.type = plainResponse.type.toUpperCase();

        res.status(201).json({ success: true, data: plainResponse });
    } catch (error) {
        console.error("ADD TRANSACTION ERROR:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// 3. Update Transaction
const updateTransaction = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, amount, type, category, date, paymentMethod, notes, description } = req.body;

        const transaction = await Transaction.findByPk(id);
        if (!transaction) {
            return res.status(404).json({ success: false, message: 'Transaction-ka ma la helin' });
        }

        const updatedData = {};
        if (title !== undefined) updatedData.title = title;
        if (amount !== undefined) updatedData.amount = parseFloat(amount);
        if (type !== undefined) updatedData.type = type.toLowerCase().trim();
        if (category !== undefined) updatedData.category = category;
        if (paymentMethod !== undefined) updatedData.paymentMethod = paymentMethod;
        if (date !== undefined) updatedData.date = date;
        if (description !== undefined || notes !== undefined) {
            updatedData.description = description || notes || '';
        }

        await transaction.update(updatedData);

        const plainResponse = transaction.get({ plain: true });
        plainResponse.type = plainResponse.type.toUpperCase();

        res.status(200).json({ success: true, data: plainResponse });
    } catch (error) {
        console.error("UPDATE TRANSACTION ERROR:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// 4. Delete Transaction
const deleteTransaction = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await Transaction.destroy({ where: { id } });
        
        if (!deleted) {
            return res.status(404).json({ success: false, message: 'Transaction-ka ma la helin' });
        }

        res.status(200).json({ success: true, message: 'Transaction-ka waa la tirtiray' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 5. Paid Today Route
const getPaidToday = async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        
        const todayTransactions = await Transaction.findAll({ raw: true });

        const filteredToday = todayTransactions
            .filter(t => {
                const tDate = String(t.date || '').split('T')[0];
                const tType = String(t.type || '').toLowerCase();
                return tDate === today && tType === 'income';
            })
            .map(t => ({
                ...t,
                type: 'INCOME'
            }));

        res.status(200).json({ 
            success: true, 
            payments: filteredToday 
        });
    } catch (error) {
        console.error("Paid Today Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// 6. Summary Route
const getSummary = async (req, res) => {
    try {
        const transactions = await Transaction.findAll({ raw: true });
        
        let totalIncome = 0;
        let totalExpense = 0;

        transactions.forEach(t => {
            const val = parseFloat(t.amount) || 0;
            const tType = String(t.type || t.category || '').toLowerCase().trim();
            
            if (tType.includes('expense') || tType === 'out') {
                totalExpense += val;
            } else if (tType.includes('income') || tType === 'in') {
                totalIncome += val;
            }
        });

        res.status(200).json({
            success: true,
            data: {
                totalIncome,
                totalExpense,
                netBalance: totalIncome - totalExpense
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getTransactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    getPaidToday,
    getSummary
};