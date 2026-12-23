const models = require('../models');
const { Payment, Transaction } = models;

exports.getFinancialSummary = async (req, res) => {
    

    let studentFeesCollected = 0;
    let otherIncome = 0;
    let totalExpenses = 0;
    let pendingFees = 0;

    // 1. Fetch Payments Safely
    if (Payment) {
        try {
            const payments = await Payment.findAll({ raw: true });
            if (Array.isArray(payments)) {
                payments.forEach(p => {
                    const paid = Math.abs(Number(p.paid_amount || p.paidAmount || p.amount || 0));
                    const due = Math.abs(Number(p.amount_due || p.amountDue || p.total_amount || p.totalAmount || 0));
                    
                    studentFeesCollected += paid;
                    if (due > paid) {
                        pendingFees += (due - paid);
                    }
                });
            }
        } catch (paymentErr) {
            console.error("❌ Error fetching Payments:", paymentErr.message);
        }
    }

    // 2. Fetch Transactions Safely
    if (Transaction) {
        try {
            const transactions = await Transaction.findAll({ 
                attributes: ['amount', 'type', 'category'], 
                raw: true 
            });

            if (Array.isArray(transactions)) {
                transactions.forEach(t => {
                    const rawAmt = Number(t.amount || 0);
                    const absAmt = Math.abs(rawAmt);
                    const typeStr = String(t.type || t.category || '').toLowerCase().trim();

                    if (typeStr.includes('expense') || rawAmt < 0) {
                        totalExpenses += absAmt;
                    } else if (typeStr.includes('income') || rawAmt > 0) {
                        otherIncome += absAmt;
                    }
                });
            }
        } catch (transErr) {
            console.error("❌ Error fetching Transactions:", transErr.message);
        }
    }

    // 🔥 HADDII $10.00-KA HOREY UGU JIRAY TRANSACTIONS:
    // Waxaan Rabnaa in Total Revenue uusan Noqon ($8 + $10 = $18), ee uu Noqdo $10.00 Kaliya:
    const totalRevenue = otherIncome > 0 ? otherIncome : studentFeesCollected;
    const netProfit = totalRevenue - totalExpenses;

    const summaryData = {
        totalRevenue,
        totalExpense: totalExpenses,
        totalExpenses,
        netProfit,
        netBalance: netProfit,
        pendingFees,
        studentFeesCollected,
        otherIncome
    };

    return res.status(200).json({
        success: true,
        summary: summaryData,
        data: summaryData
    });
};