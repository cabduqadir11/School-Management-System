import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
    DollarSign, TrendingUp, TrendingDown, Plus, Pencil, Trash2, 
    Printer, FileSpreadsheet, FileText, DownloadCloud, RefreshCw, 
    Filter, Calendar, X, AlertCircle, CheckCircle 
} from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const IncomeExpenses = () => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [syncingFees, setSyncingFees] = useState(false);
    const [filterType, setFilterType] = useState('ALL');
    const [filterDate, setFilterDate] = useState('ALL');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editId, setEditId] = useState(null);
    const [deleteId, setDeleteId] = useState(null);
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

    const [formData, setFormData] = useState({
        title: '',
        amount: '',
        type: 'INCOME',
        category: 'Month Fee',
        paymentMethod: 'EVC Plus',
        date: new Date().toISOString().split('T')[0]
    });

    const API_URL = 'http://localhost:5000/api/transactions';

    const showToast = (message, type = 'success') => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 4000);
    };

    const fetchTransactions = async () => {
        setLoading(true);
        try {
            const res = await axios.get(API_URL);
            setTransactions(res.data.data || res.data || []);
        } catch (err) {
            showToast('Lama soo kicin karin xogta transactions-ka!', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTransactions();
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleTypeChange = (type) => {
        setFormData(prev => ({
            ...prev,
            type,
            category: type === 'INCOME' ? 'Month Fee' : 'Operating'
        }));
    };

    const resetForm = () => {
        setFormData({
            title: '',
            amount: '',
            type: 'INCOME',
            category: 'Month Fee',
            paymentMethod: 'EVC Plus',
            date: new Date().toISOString().split('T')[0]
        });
        setEditId(null);
        setIsFormOpen(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.title || !formData.amount || Number(formData.amount) <= 0) {
            showToast('Fadhlan buuxi cinwaanka iyo lacag sax ah!', 'error');
            return;
        }

        const payload = {
            ...formData,
            amount: parseFloat(formData.amount)
        };

        setLoading(true);
        try {
            if (editId) {
                await axios.put(`${API_URL}/${editId}`, payload);
                showToast('Transaction-ka waa la cusbooneysiiyay!');
            } else {
                await axios.post(API_URL, payload);
                showToast('Transaction cusub waa la kaydiyay!');
            }
            resetForm();
            fetchTransactions();
        } catch (err) {
            showToast(err.response?.data?.message || 'Cillad ayaa dhacday!', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (transaction) => {
        setEditId(transaction.id || transaction._id);
        const formattedDate = transaction.date 
            ? new Date(transaction.date).toISOString().split('T')[0] 
            : new Date().toISOString().split('T')[0];

        setFormData({
            title: transaction.title || '',
            amount: transaction.amount || '',
            type: transaction.type || 'INCOME',
            category: transaction.category || (transaction.type === 'EXPENSE' ? 'Operating' : 'Month Fee'),
            paymentMethod: transaction.paymentMethod || transaction.payment_method || 'EVC Plus',
            date: formattedDate
        });
        setIsFormOpen(true);
    };

    const confirmDelete = async () => {
        if (!deleteId) return;
        try {
            await axios.delete(`${API_URL}/${deleteId}`);
            showToast('Transaction-ka waa la tirtiray!');
            fetchTransactions();
        } catch (err) {
            showToast('Waa lagu guuldareystay tirtirista!', 'error');
        } finally {
            setDeleteId(null);
        }
    };

    const autoSyncFeesToIncome = async () => {
        setSyncingFees(true);
        try {
            const res = await axios.post(`${API_URL}/sync-fees`);
            showToast(res.data?.message || 'Auto-Sync waa lagu guuleystay!');
            fetchTransactions();
        } catch (err) {
            showToast('Waa lagu guuldareystay sync-ga fees-ka!', 'error');
        } finally {
            setSyncingFees(false);
        }
    };

    // Export Functions
    const handlePrint = () => {
        window.print();
    };

    const handleExportExcel = () => {
        const headers = ["Taariikhda", "Nooca", "Cinwaanka", "Category", "Lacagta ($)", "Method"];
        const rows = filteredTransactions.map(t => [
            (t.date || t.createdAt || '').split('T')[0],
            t.type,
            `"${(t.title || '').replace(/"/g, '""')}"`,
            t.category || 'General',
            t.amount,
            t.paymentMethod || t.payment_method || 'Cash'
        ]);

        const csvContent = "data:text/csv;charset=utf-8," 
            + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `Transactions_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleExportPDF = () => {
        const doc = new jsPDF();
        doc.text("Income & Expenses Report", 14, 15);
        
        const tableColumn = ["Date", "Type", "Title", "Category", "Amount ($)", "Method"];
        const tableRows = filteredTransactions.map(t => [
            (t.date || t.createdAt || '').split('T')[0],
            t.type,
            t.title,
            t.category || 'General',
            `$${Number(t.amount || 0).toFixed(2)}`,
            t.paymentMethod || t.payment_method || 'Cash'
        ]);

        doc.autoTable({
            head: [tableColumn],
            body: tableRows,
            startY: 20,
        });

        doc.save(`Transactions_Report_${new Date().toISOString().split('T')[0]}.pdf`);
    };

    // Filter Logic
    const filteredTransactions = transactions.filter(t => {
        if (filterType !== 'ALL' && t.type !== filterType) return false;
        
        const rawDate = t.date || t.createdAt;
        if (!rawDate) return true;

        const tDate = new Date(rawDate);
        const today = new Date();
        
        if (filterDate === 'TODAY') {
            return tDate.toISOString().split('T')[0] === today.toISOString().split('T')[0];
        }
        if (filterDate === 'THIS_MONTH') {
            return tDate.getMonth() === today.getMonth() && tDate.getFullYear() === today.getFullYear();
        }
        
        return true;
    });

    const totalIncome = filteredTransactions
        .filter(t => t.type === 'INCOME')
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    const totalExpense = filteredTransactions
        .filter(t => t.type === 'EXPENSE')
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    const netBalance = totalIncome - totalExpense;

    return (
        <div className="p-8 bg-slate-50 min-h-screen space-y-8 pb-32">
            {toast.show && (
                <div className={`fixed top-6 right-6 z-50 px-6 py-3.5 rounded-[15px] font-bold shadow-lg text-sm flex items-center gap-2 print:hidden ${toast.type === 'error' ? 'bg-rose-600 text-white' : 'bg-emerald-600 text-white'}`}>
                    {toast.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle size={18} />}
                    {toast.message}
                </div>
            )}

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-800 uppercase tracking-wide flex items-center gap-2">
                        <DollarSign className="text-blue-600" size={32} /> Income & Expenses
                    </h1>
                    <p className="text-slate-400 font-semibold text-sm">Maamulka Dakhliga, Kharashadka & Dhammaan Mucaamalaadka (Transactions)</p>
                </div>
                <div className="flex flex-wrap gap-2 print:hidden">
                    <button 
                        onClick={handlePrint} 
                        className="px-3.5 py-3 bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 font-bold text-xs uppercase rounded-[16px] transition cursor-pointer flex items-center gap-1.5 shadow-sm"
                        title="Print"
                    >
                        <Printer size={16} /> Print
                    </button>
                    <button 
                        onClick={handleExportExcel} 
                        className="px-3.5 py-3 bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 font-bold text-xs uppercase rounded-[16px] transition cursor-pointer flex items-center gap-1.5 shadow-sm"
                        title="Export to Excel"
                    >
                        <FileSpreadsheet size={16} /> Excel
                    </button>
                    <button 
                        onClick={handleExportPDF} 
                        className="px-3.5 py-3 bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 font-bold text-xs uppercase rounded-[16px] transition cursor-pointer flex items-center gap-1.5 shadow-sm"
                        title="Export to PDF"
                    >
                        <FileText size={16} /> PDF
                    </button>
                    <button 
                        onClick={autoSyncFeesToIncome} 
                        disabled={syncingFees}
                        className="px-3.5 py-3 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold text-xs uppercase rounded-[16px] transition cursor-pointer flex items-center gap-1.5 shadow-sm"
                    >
                        <DownloadCloud size={16} /> {syncingFees ? 'Syncing...' : 'Auto-Sync'}
                    </button>
                    <button onClick={fetchTransactions} className="p-3 bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 rounded-[16px] transition cursor-pointer shadow-sm">
                        <RefreshCw size={16} />
                    </button>
                    <button 
                        onClick={() => { resetForm(); setIsFormOpen(true); }}
                        className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase rounded-[16px] shadow-md flex items-center gap-2 transition cursor-pointer"
                    >
                        <Plus size={16} /> Add New
                    </button>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-[25px] shadow-sm border border-slate-200/80 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-black uppercase text-slate-400 tracking-wider">Total Income (Dakhli)</p>
                        <h2 className="text-3xl font-black text-emerald-600 mt-1">${totalIncome.toFixed(2)}</h2>
                    </div>
                    <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
                        <TrendingUp size={28} />
                    </div>
                </div>

                <div className="bg-white p-6 rounded-[25px] shadow-sm border border-slate-200/80 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-black uppercase text-slate-400 tracking-wider">Total Expenses (Kharash)</p>
                        <h2 className="text-3xl font-black text-rose-600 mt-1">${totalExpense.toFixed(2)}</h2>
                    </div>
                    <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center">
                        <TrendingDown size={28} />
                    </div>
                </div>

                <div className="bg-white p-6 rounded-[25px] shadow-sm border border-slate-200/80 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-black uppercase text-slate-400 tracking-wider">Net Balance (Xisaabta)</p>
                        <h2 className={`text-3xl font-black mt-1 ${netBalance >= 0 ? 'text-blue-600' : 'text-rose-600'}`}>
                            ${netBalance.toFixed(2)}
                        </h2>
                    </div>
                    <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
                        <DollarSign size={28} />
                    </div>
                </div>
            </div>

            {/* Filters Bar */}
            <div className="bg-white p-4 rounded-[20px] shadow-sm border border-slate-200/80 flex flex-wrap items-center justify-between gap-4 print:hidden">
                <div className="flex items-center gap-2">
                    <Filter size={18} className="text-slate-400 ml-2" />
                    <span className="text-xs font-black text-slate-500 uppercase">Type:</span>
                    {['ALL', 'INCOME', 'EXPENSE'].map(type => (
                        <button
                            key={type}
                            onClick={() => setFilterType(type)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${filterType === type ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                        >
                            {type}
                        </button>
                    ))}
                </div>

                <div className="flex items-center gap-2">
                    <Calendar size={18} className="text-slate-400" />
                    <span className="text-xs font-black text-slate-500 uppercase">Time:</span>
                    {['ALL', 'TODAY', 'THIS_MONTH'].map(d => (
                        <button
                            key={d}
                            onClick={() => setFilterDate(d)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${filterDate === d ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                        >
                            {d.replace('_', ' ')}
                        </button>
                    ))}
                </div>
            </div>

            {/* Transactions Table */}
            <div className="bg-white rounded-[25px] shadow-md border border-slate-200/60 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-800 text-slate-200 uppercase text-[11px] font-black tracking-wider">
                            <tr>
                                <th className="p-4 pl-6">Taariikhda</th>
                                <th className="p-4">Nooca</th>
                                <th className="p-4">Cinwaanka (Title)</th>
                                <th className="p-4">Category</th>
                                <th className="p-4">Lacagta ($)</th>
                                <th className="p-4">Method</th>
                                <th className="p-4 pr-6 text-center print:hidden">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-semibold text-slate-700 text-sm">
                            {loading ? (
                                <tr><td colSpan="7" className="p-8 text-center font-bold text-slate-400">Loading transactions...</td></tr>
                            ) : filteredTransactions.length === 0 ? (
                                <tr><td colSpan="7" className="p-8 text-center font-bold text-slate-400">Wax transaction ah oo la helay ma jiraan!</td></tr>
                            ) : (
                                filteredTransactions.map((t) => (
                                    <tr key={t.id || t._id} className="hover:bg-slate-50 transition">
                                        <td className="p-4 pl-6 font-bold text-slate-600">
                                            {(t.date || t.createdAt || '').split('T')[0]}
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-black ${t.type === 'INCOME' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                                                {t.type}
                                            </span>
                                        </td>
                                        <td className="p-4 font-bold text-slate-800">{t.title}</td>
                                        <td className="p-4 text-slate-500">{t.category || 'General'}</td>
                                        <td className={`p-4 font-black ${t.type === 'INCOME' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                            {t.type === 'INCOME' ? '+' : '-'}${Number(t.amount || 0).toFixed(2)}
                                        </td>
                                        <td className="p-4">{t.paymentMethod || t.payment_method || 'Cash'}</td>
                                        <td className="p-4 pr-6 text-center flex justify-center gap-2 print:hidden">
                                            <button 
                                                onClick={() => handleEdit(t)} 
                                                className="p-2 bg-slate-100 text-blue-600 hover:bg-blue-50 rounded-lg transition cursor-pointer"
                                                title="Wax ka badal (Edit)"
                                            >
                                                <Pencil size={16} />
                                            </button>
                                            <button 
                                                onClick={() => setDeleteId(t.id || t._id)} 
                                                className="p-2 bg-slate-100 text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                                                title="Tirtir (Delete)"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ADD / EDIT FORM MODAL */}
            {isFormOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 print:hidden">
                    <div className="bg-white w-full max-w-xl rounded-3xl overflow-hidden shadow-2xl relative border border-slate-100">
                        <div className="bg-slate-900 text-white px-8 py-5 flex items-center justify-between">
                            <h2 className="text-base font-black tracking-wide uppercase flex items-center gap-2">
                                {editId ? '✏️ Edit Transaction' : '➕ Add Income / Expense'}
                            </h2>
                            <button onClick={resetForm} className="text-slate-400 hover:text-white transition cursor-pointer p-1 rounded-lg">
                                <X size={22} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-8 space-y-5">
                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    type="button"
                                    onClick={() => handleTypeChange('INCOME')}
                                    className={`py-3.5 rounded-2xl font-black text-xs uppercase transition cursor-pointer ${formData.type === 'INCOME' ? 'bg-emerald-600 text-white shadow-md' : 'bg-slate-100 text-slate-600'}`}
                                >
                                    🟢 Income (Dakhli)
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleTypeChange('EXPENSE')}
                                    className={`py-3.5 rounded-2xl font-black text-xs uppercase transition cursor-pointer ${formData.type === 'EXPENSE' ? 'bg-rose-600 text-white shadow-md' : 'bg-slate-100 text-slate-600'}`}
                                >
                                    🔴 Expense (Kharash)
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-black text-slate-700 uppercase mb-2">Cinwaanka (Title)</label>
                                    <input
                                        type="text"
                                        name="title"
                                        value={formData.title}
                                        onChange={handleInputChange}
                                        placeholder={formData.type === 'INCOME' ? "e.g. Month Fee / Magaca Ardayga" : "e.g. Koronto, Kirada, iwm."}
                                        className="w-full bg-[#f8fafc] border border-slate-200 text-slate-800 rounded-2xl p-3.5 font-bold text-sm outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-black text-slate-700 uppercase mb-2">Lacagta ($)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        name="amount"
                                        value={formData.amount}
                                        onChange={handleInputChange}
                                        placeholder="0.00"
                                        className="w-full bg-[#f8fafc] border border-slate-200 text-slate-800 rounded-2xl p-3.5 font-bold text-sm outline-none focus:border-blue-500"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-black text-slate-700 uppercase mb-2">Category</label>
                                    <select
                                        name="category"
                                        value={formData.category}
                                        onChange={handleInputChange}
                                        className="w-full bg-[#f8fafc] border border-slate-200 text-slate-800 rounded-2xl p-3.5 font-bold text-sm outline-none focus:border-blue-500"
                                    >
                                        {formData.type === 'INCOME' ? (
                                            <>
                                                <option value="Month Fee">Month Fee</option>
                                                <option value="Registration Fee">Registration Fee</option>
                                                <option value="Exam Fee">Exam Fee</option>
                                                <option value="Books / Material">Books / Material</option>
                                                <option value="Other Income">Dakhli Kale (Other)</option>
                                            </>
                                        ) : (
                                            <>
                                                <option value="Operating">Operating / Shaqo</option>
                                                <option value="Salaries">Mushaar (Salaries)</option>
                                                <option value="Rent">Kira (Rent)</option>
                                                <option value="Utilities">Utilities (Koronto/Biyo)</option>
                                                <option value="Equipment">Qalab / Maintenance</option>
                                                <option value="Other Expense">Kharashyo kale (Other)</option>
                                            </>
                                        )}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-black text-slate-700 uppercase mb-2">Payment Method</label>
                                    <select
                                        name="paymentMethod"
                                        value={formData.paymentMethod}
                                        onChange={handleInputChange}
                                        className="w-full bg-[#f8fafc] border border-slate-200 text-slate-800 rounded-2xl p-3.5 font-bold text-sm outline-none focus:border-blue-500"
                                    >
                                        <option value="EVC Plus">EVC Plus</option>
                                        <option value="Cash">Cash</option>
                                        <option value="Zaad">Zaad</option>
                                        <option value="Sahal">Sahal</option>
                                        <option value="E-Dahab">E-Dahab</option>
                                        <option value="Bank Transfer">Bank Transfer</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-black text-slate-700 uppercase mb-2">Taariikhda</label>
                                <input
                                    type="date"
                                    name="date"
                                    value={formData.date}
                                    onChange={handleInputChange}
                                    className="w-full bg-[#f8fafc] border border-slate-200 text-slate-800 rounded-2xl p-3.5 font-bold text-sm outline-none focus:border-blue-500"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                                <button type="button" onClick={resetForm} className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs uppercase rounded-2xl transition cursor-pointer">
                                    Jooji
                                </button>
                                <button type="submit" disabled={loading} className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase rounded-2xl shadow-md transition cursor-pointer disabled:opacity-50">
                                    {loading ? 'Kaydinayaa...' : editId ? 'Update Transaction' : 'Kaydi Transaction'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* DELETE CONFIRMATION MODAL */}
            {deleteId && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 print:hidden">
                    <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl text-center space-y-4">
                        <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mx-auto">
                            <AlertCircle size={28} />
                        </div>
                        <h3 className="text-lg font-black text-slate-800">Ma hubtaa inaad tirtirto?</h3>
                        <p className="text-xs text-slate-500 font-semibold">Mucaamalaadkan dib looma soo celin karo marka la tirtiro.</p>
                        <div className="flex justify-center gap-3 pt-2">
                            <button onClick={() => setDeleteId(null)} className="px-5 py-2.5 bg-slate-100 text-slate-600 font-bold text-xs uppercase rounded-xl hover:bg-slate-200 transition">
                                Maya, Jooji
                            </button>
                            <button onClick={confirmDelete} className="px-5 py-2.5 bg-rose-600 text-white font-bold text-xs uppercase rounded-xl hover:bg-rose-700 transition">
                                Haa, Tirtir
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default IncomeExpenses;