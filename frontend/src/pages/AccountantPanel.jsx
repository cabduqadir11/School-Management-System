import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
    PieChart, 
    TrendingUp, 
    TrendingDown, 
    DollarSign, 
    FileText, 
    RefreshCw, 
    Download, 
    CheckCircle, 
    Clock
} from 'lucide-react';

const AccountantPanel = () => {
    const [loading, setLoading] = useState(false);
    
    const [summary, setSummary] = useState({
        totalCollectedFees: 0,
        totalPendingFees: 0,
        totalExpenses: 0,
        totalOtherIncome: 0,
        totalRevenue: 0, // 👈 Ku dar
        netProfit: 0,    // 👈 Ku dar
        activeStudentsCount: 0
    });

    const getAxiosConfig = () => {
        const token = localStorage.getItem('token');
        return {
            headers: { Authorization: `Bearer ${token ? token.replace(/"/g, '') : ''}` }
        };
    };

    const fetchFinancialSummary = async () => {
        setLoading(true);
        try {
            const res = await axios.get('http://localhost:5000/api/financial/summary', getAxiosConfig());
            if (res && res.data) {
                const data = res.data.summary || res.data.data || res.data;
                setSummary({
                    totalCollectedFees: Number(data.studentFeesCollected || data.totalCollectedFees || data.collectedFees || 0),
                    totalPendingFees: Number(data.pendingFees || data.totalPendingFees || 0),
                    totalExpenses: Number(data.totalExpense || data.totalExpenses || data.expenses || 0),
                    totalOtherIncome: Number(data.otherIncome || data.totalOtherIncome || 0),
                    totalRevenue: Number(data.totalRevenue || 0), // 👈 Ka akhriso Backend-ka
                    netProfit: Number(data.netProfit || data.netBalance || 0), // 👈 Ka akhriso Backend-ka
                    activeStudentsCount: Number(data.activeStudentsCount || 0)
                });
            }
        } catch (err) {
            console.log("Finance summary endpoint error/offline. Showing safety state.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFinancialSummary();
    }, []);

    const handlePrintReport = () => {
        window.print();
    };

    const collected = Number(summary?.totalCollectedFees || 0);
    const otherIncome = Number(summary?.totalOtherIncome || 0);
    const expenses = Number(summary?.totalExpenses || 0);
    const pending = Number(summary?.totalPendingFees || 0);
    
    // 🟢 Halkaani waa meeshii ay dhibtu ka taagnayd:
    // Haddii Backend-ku uu soo diro totalRevenue, kaas isticmaal. 
    // Haddii kale, isticmaal otherIncome (haddii $10 uu yahay dakhliga dhabta ah)
    const totalRevenue = summary.totalRevenue || otherIncome || (collected + otherIncome);
    const netProfit = summary.netProfit || (totalRevenue - expenses);

    return (
        <div className="p-8 bg-slate-50 min-h-screen space-y-8 pb-32">
            
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-800 uppercase tracking-wide flex items-center gap-2">
                        <PieChart className="text-blue-600" size={32} /> Accountant Panel & Financial Summary
                    </h1>
                    <p className="text-slate-400 font-semibold text-sm">Nidaamka Maamulka Guud ee Xisaabaadka & Warbixinnada Dugsiga</p>
                </div>
                <div className="flex gap-3">
                    <button 
                        onClick={fetchFinancialSummary} 
                        className={`p-3 bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 rounded-[18px] transition cursor-pointer ${loading ? 'animate-spin' : ''}`}
                    >
                        <RefreshCw size={18} />
                    </button>
                    <button 
                        onClick={handlePrintReport}
                        className="px-6 py-3.5 bg-slate-900 hover:bg-black text-white font-black text-sm uppercase rounded-[18px] shadow-md flex items-center gap-2 transition cursor-pointer"
                    >
                        <Download size={18} /> Print / Export PDF
                    </button>
                </div>
            </div>

            {/* Top Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* Total Revenue */}
                <div className="bg-white p-6 rounded-[25px] shadow-sm border border-slate-200/80">
                    <div className="flex justify-between items-center">
                        <span className="text-xs font-black uppercase text-slate-400 tracking-wider">Total Revenue</span>
                        <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                            <TrendingUp size={20} />
                        </div>
                    </div>
                    <h2 className="text-3xl font-black text-slate-800 mt-2">${totalRevenue.toFixed(2)}</h2>
                    <p className="text-xs font-bold text-emerald-600 mt-1 flex items-center gap-1">
                        <CheckCircle size={12} /> Fee-yada la soo ururiyay + Income
                    </p>
                </div>

                {/* Total Expenses */}
                <div className="bg-white p-6 rounded-[25px] shadow-sm border border-slate-200/80">
                    <div className="flex justify-between items-center">
                        <span className="text-xs font-black uppercase text-slate-400 tracking-wider">Total Expenses</span>
                        <div className="w-10 h-10 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center">
                            <TrendingDown size={20} />
                        </div>
                    </div>
                    <h2 className="text-3xl font-black text-slate-800 mt-2">${expenses.toFixed(2)}</h2>
                    <p className="text-xs font-bold text-rose-500 mt-1">Kharashadka baxay oo dhan</p>
                </div>

                {/* Net Profit */}
                <div className="bg-white p-6 rounded-[25px] shadow-sm border border-slate-200/80">
                    <div className="flex justify-between items-center">
                        <span className="text-xs font-black uppercase text-slate-400 tracking-wider">Net Balance / Profit</span>
                        <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                            <DollarSign size={20} />
                        </div>
                    </div>
                    <h2 className={`text-3xl font-black mt-2 ${netProfit >= 0 ? 'text-blue-600' : 'text-rose-600'}`}>
                        ${netProfit.toFixed(2)}
                    </h2>
                    <p className="text-xs font-bold text-slate-400 mt-1">Faaiidada nadiifka ah (Revenue - Expenses)</p>
                </div>

                {/* Pending Fees */}
                <div className="bg-white p-6 rounded-[25px] shadow-sm border border-slate-200/80">
                    <div className="flex justify-between items-center">
                        <span className="text-xs font-black uppercase text-slate-400 tracking-wider">Pending Fees</span>
                        <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
                            <Clock size={20} />
                        </div>
                    </div>
                    <h2 className="text-3xl font-black text-amber-600 mt-2">${pending.toFixed(2)}</h2>
                    <p className="text-xs font-bold text-amber-500 mt-1">Lacagaha ka dhiman ardayda</p>
                </div>

            </div>

            {/* Financial Summary Breakdown */}
            <div className="bg-white p-8 rounded-[25px] shadow-md border border-slate-200/60 space-y-6">
                <h3 className="text-lg font-black text-slate-800 uppercase tracking-wide flex items-center gap-2">
                    <FileText className="text-blue-600" size={20} /> Breakdown-ka Dakhliga & Kharashka
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* Income Sources */}
                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200/60 space-y-4">
                        <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider">Dakhliga Soo Galay (Incomes)</h4>
                        <div className="space-y-3 font-bold text-sm">
                            <div className="flex justify-between items-center py-2 border-b border-slate-200/60">
                                <span className="text-slate-600">Student Fees (Khadka Ardayda):</span>
                                <span className="text-emerald-600 font-black">${collected.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-slate-200/60">
                                <span className="text-slate-600">Dakhliyada Kale (Other Incomes):</span>
                                <span className="text-emerald-600 font-black">${otherIncome.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between items-center pt-2 text-base font-black">
                                <span className="text-slate-800">ISU GEYN (TOTAL INCOMES):</span>
                                <span className="text-emerald-600">${totalRevenue.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Expense Breakdown */}
                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200/60 space-y-4">
                        <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider">Kharashadka Baxay (Expenses)</h4>
                        <div className="space-y-3 font-bold text-sm">
                            <div className="flex justify-between items-center py-2 border-b border-slate-200/60">
                                <span className="text-slate-600">Operating & General Expenses:</span>
                                <span className="text-rose-600 font-black">${expenses.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between items-center pt-2 text-base font-black">
                                <span className="text-slate-800">ISU GEYN (TOTAL EXPENSES):</span>
                                <span className="text-rose-600">${expenses.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                </div>
            </div>

        </div>
    );
};

export default AccountantPanel;