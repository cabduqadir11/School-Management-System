import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
    FileText, 
    Search, 
    Filter, 
    Printer, 
    RefreshCw, 
    Trash2, 
    DollarSign, 
    CheckCircle, 
    AlertTriangle, 
    Clock,
    X
} from 'lucide-react';

const FeesReport = () => {
    const [reportData, setReportData] = useState([]);
    const [summary, setSummary] = useState({
        totalExpected: 0,
        totalCollected: 0,
        totalRemaining: 0,
        collectionRate: 0
    });
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(false);

    // Filters
    const [selectedClass, setSelectedClass] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [searchQuery, setSearchQuery] = useState('');

    // Custom Delete Modal State
    const [deleteModal, setDeleteModal] = useState({ show: false, paymentId: null });

    const [toast, setToast] = useState({ show: false, message: '', type: '' });

    const showToast = (message, type = 'success') => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast({ show: false, message: '', type: '' }), 4000);
    };

    const getAxiosConfig = () => {
        const token = localStorage.getItem('token');
        return {
            headers: { Authorization: `Bearer ${token ? token.replace(/"/g, '') : ''}` }
        };
    };

    // Fetch Classes
    const fetchClasses = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/classes', getAxiosConfig());
            setClasses(res.data.data || res.data || []);
        } catch (err) {
            console.error("Error fetching classes:", err);
        }
    };

    // Fetch Fees Report
    const fetchFeesReport = async () => {
        setLoading(true);
        try {
            let url = `http://localhost:5000/api/finance/fees-report?status=${statusFilter}`;
            if (selectedClass) url += `&classId=${selectedClass}`;
            if (startDate && endDate) url += `&startDate=${startDate}&endDate=${endDate}`;

            const res = await axios.get(url, getAxiosConfig());

            if (res.data.success) {
                setReportData(res.data.data || []);
                setSummary(res.data.summary || {
                    totalExpected: 0,
                    totalCollected: 0,
                    totalRemaining: 0,
                    collectionRate: 0
                });
            }
        } catch (err) {
            showToast("Maamule, waa la soo jiidi waayay warbixinta lacagaha!", "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchClasses();
    }, []);

    useEffect(() => {
        fetchFeesReport();
    }, [selectedClass, statusFilter, startDate, endDate]);

    // Open Delete Modal
    const confirmDelete = (id) => {
        setDeleteModal({ show: true, paymentId: id });
    };

    // Execute Delete Action
    const handleDeletePayment = async () => {
        if (!deleteModal.paymentId) return;

        try {
            const res = await axios.delete(`http://localhost:5000/api/finance/payments/${deleteModal.paymentId}`, getAxiosConfig());
            if (res.data.success) {
                showToast("Maamule, lacag bixinta waa la tirtiray! 🗑️");
                fetchFeesReport();
            }
        } catch (err) {
            showToast("Maamule, waa la tirtiri waayay!", "error");
        } finally {
            setDeleteModal({ show: false, paymentId: null });
        }
    };

    // Filter by Search Query & Ensure Correct Status Matching
    const filteredReport = reportData.filter(item => {
        const studentName = (item.studentName || item.Student?.fullName || `${item.Student?.first_name || ''} ${item.Student?.last_name || ''}`).toLowerCase();
        const receipt = (item.receiptNo || item.receipt_no || '').toLowerCase();
        const className = (item.className || item.Student?.className || item.Class?.class_name || '').toLowerCase();
        const q = searchQuery.toLowerCase();

        const matchesSearch = studentName.includes(q) || receipt.includes(q) || className.includes(q);

        // Status Verification Filter (Fallback to ensure Unpaid shows correctly)
        const due = Number(item.amountDue ?? item.amount_due ?? 0);
        const paid = Number(item.paidAmount ?? item.paid_amount ?? 0);

        let currentStatus = 'unpaid';
        if (item.status === 'paid' || (paid >= due && due > 0)) {
            currentStatus = 'paid';
        } else if (item.status === 'partial' || (paid > 0 && paid < due)) {
            currentStatus = 'partial';
        }

        const matchesStatus = statusFilter === 'all' || currentStatus === statusFilter;

        return matchesSearch && matchesStatus;
    });

    return (
        <div className="p-8 bg-slate-50 min-h-screen space-y-8 pb-32 relative">
            
            {/* Toast Notification */}
            {toast.show && (
                <div className={`fixed top-6 right-6 z-50 px-6 py-3.5 rounded-[15px] font-bold shadow-lg text-sm flex items-center gap-2 ${toast.type === 'error' ? 'bg-rose-600 text-white' : 'bg-emerald-600 text-white'}`}>
                    {toast.message}
                </div>
            )}

            {/* Delete Modal Box */}
            {deleteModal.show && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                            <h3 className="font-black text-slate-800 text-base flex items-center gap-2">
                                <AlertTriangle className="text-rose-500" size={20} /> Xaqiijin Tirtiris
                            </h3>
                            <button 
                                onClick={() => setDeleteModal({ show: false, paymentId: null })}
                                className="p-1 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
                            >
                                <X size={18} />
                            </button>
                        </div>
                        
                        <div className="py-4">
                            <p className="text-slate-600 font-semibold text-sm leading-relaxed">
                                Maamule, ma ziidsan tahay inaad tirtirto xogtan lacagta ah? Action-kan dib looma soo celin karo.
                            </p>
                        </div>

                        <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                            <button 
                                onClick={() => setDeleteModal({ show: false, paymentId: null })}
                                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer"
                            >
                                Maya, Ka noqod
                            </button>
                            <button 
                                onClick={handleDeletePayment}
                                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl transition cursor-pointer shadow-md shadow-rose-200"
                            >
                                Haa, Tirtir
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-800 uppercase tracking-wide flex items-center gap-2">
                        <FileText className="text-blue-600" size={32} /> Fees Report & Analytics
                    </h1>
                    <p className="text-slate-400 font-semibold text-sm">Warbixinta Guud ee Lacagaha Dugsiga Al-Halim</p>
                </div>
                <div className="flex gap-3">
                    <button 
                        onClick={() => window.print()} 
                        className="px-5 py-3 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs uppercase rounded-2xl flex items-center gap-2 transition cursor-pointer"
                    >
                        <Printer size={16} /> Print Report
                    </button>
                    <button 
                        onClick={fetchFeesReport} 
                        className="p-3 bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 rounded-2xl transition cursor-pointer"
                    >
                        <RefreshCw size={18} />
                    </button>
                </div>
            </div>

            {/* 📊 SUMMARY CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm flex items-center gap-4">
                    <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl">
                        <DollarSign size={28} />
                    </div>
                    <div>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Expected</span>
                        <h3 className="text-2xl font-black text-slate-800">${Number(summary.totalExpected || 0).toFixed(2)}</h3>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm flex items-center gap-4">
                    <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl">
                        <CheckCircle size={28} />
                    </div>
                    <div>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Collected</span>
                        <h3 className="text-2xl font-black text-emerald-600">${Number(summary.totalCollected || 0).toFixed(2)}</h3>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm flex items-center gap-4">
                    <div className="p-4 bg-rose-50 text-rose-600 rounded-2xl">
                        <AlertTriangle size={28} />
                    </div>
                    <div>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Remaining</span>
                        <h3 className="text-2xl font-black text-rose-600">${Number(summary.totalRemaining || 0).toFixed(2)}</h3>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm flex items-center gap-4">
                    <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl">
                        <Clock size={28} />
                    </div>
                    <div>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Collection Rate</span>
                        <h3 className="text-2xl font-black text-indigo-600">{summary.collectionRate}%</h3>
                    </div>
                </div>
            </div>

            {/* 🔍 FILTERS BAR */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80 space-y-4">
                <div className="flex items-center gap-2 text-slate-700 font-black text-xs uppercase tracking-wider border-b border-slate-100 pb-3">
                    <Filter size={16} /> Filter Report
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Class / Fasal</label>
                        <select 
                            value={selectedClass} 
                            onChange={(e) => setSelectedClass(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-semibold text-xs text-slate-700 outline-none"
                        >
                            <option value="">Dhammaan Fasallada</option>
                            {classes.map(c => (
                                <option key={c.id || c.classId || c._id} value={c.id || c.classId || c._id}>
                                    {c.className || c.name || c.class_name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Status</label>
                        <select 
                            value={statusFilter} 
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-semibold text-xs text-slate-700 outline-none"
                        >
                            <option value="all">Dhammaan Status-ka</option>
                            <option value="paid">Wada Bixiyay (Paid)</option>
                            <option value="partial">Qayb Bixiyay (Partial)</option>
                            <option value="unpaid">Muxuu Bixin (Unpaid)</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">From Date</label>
                        <input 
                            type="date" 
                            value={startDate} 
                            onChange={(e) => setStartDate(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-semibold text-xs text-slate-700 outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">To Date</label>
                        <input 
                            type="date" 
                            value={endDate} 
                            onChange={(e) => setEndDate(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-semibold text-xs text-slate-700 outline-none"
                        />
                    </div>
                </div>

                <div className="pt-2">
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center gap-3">
                        <Search size={18} className="text-slate-400" />
                        <input 
                            type="text" 
                            placeholder="Raadi magaca ardayga, Fasalka ama Receipt No..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-transparent outline-none font-semibold text-slate-700 text-xs"
                        />
                    </div>
                </div>
            </div>

            {/* 📋 REPORT TABLE */}
            <div className="bg-white rounded-3xl shadow-md border border-slate-200/60 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-800 text-slate-200 uppercase text-[10px] font-black tracking-wider">
                            <tr>
                                <th className="p-4 pl-6">Receipt No</th>
                                <th className="p-4">Ardayga</th>
                                <th className="p-4">Class</th>
                                <th className="p-4">Fee Type</th>
                                <th className="p-4">Amount Due</th>
                                <th className="p-4">Paid</th>
                                <th className="p-4">Remaining</th>
                                <th className="p-4">Status</th>
                                <th className="p-4 pr-6 text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-semibold text-slate-700 text-xs">
                            {loading ? (
                                <tr><td colSpan="9" className="p-8 text-center font-bold text-slate-400">Loading report...</td></tr>
                            ) : filteredReport.length === 0 ? (
                                <tr><td colSpan="9" className="p-8 text-center font-bold text-slate-400">Wax xog ah la ma helin!</td></tr>
                            ) : (
                                filteredReport.map((p) => {
                                    const due = Number(p.amountDue ?? p.amount_due ?? 0);
                                    const paid = Number(p.paidAmount ?? p.paid_amount ?? 0);
                                    const remaining = Number(p.remainingAmount ?? p.remaining_amount ?? (due - paid));

                                    let badge = <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-rose-50 text-rose-600">UNPAID</span>;
                                    if (p.status === 'paid' || (paid >= due && due > 0)) {
                                        badge = <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-emerald-50 text-emerald-600">PAID</span>;
                                    } else if (p.status === 'partial' || (paid > 0 && paid < due)) {
                                        badge = <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-amber-50 text-amber-600">PARTIAL</span>;
                                    }

                                    const studentName = p.studentName || `${p.Student?.first_name || p.Student?.firstName || ''} ${p.Student?.last_name || p.Student?.lastName || ''}`.trim() || 'N/A';
                                    const className = p.className || p.Class?.class_name || p.Student?.className || 'N/A';
                                    const receiptNo = p.receiptNo || p.receipt_no || 'N/A';
                                    const feeType = p.feeType || p.fee_type || 'Tuition';

                                    return (
                                        <tr key={p.id} className="hover:bg-slate-50 transition">
                                            <td className="p-4 pl-6 font-bold text-blue-600">{receiptNo}</td>
                                            <td className="p-4 font-bold text-slate-800">{studentName}</td>
                                            <td className="p-4 font-bold text-indigo-700">{className}</td>
                                            <td className="p-4">{feeType}</td>
                                            <td className="p-4 font-bold">${due.toFixed(2)}</td>
                                            <td className="p-4 text-emerald-600 font-bold">${paid.toFixed(2)}</td>
                                            <td className="p-4 text-rose-500 font-bold">${remaining.toFixed(2)}</td>
                                            <td className="p-4">{badge}</td>
                                            <td className="p-4 pr-6 text-center">
                                                <button 
                                                    onClick={() => confirmDelete(p.id)} 
                                                    className="p-2 bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-600 rounded-lg transition cursor-pointer" 
                                                    title="Delete"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

        </div>
    );
};

export default FeesReport;