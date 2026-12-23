import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
    DollarSign, 
    Search, 
    Plus, 
    Edit, 
    Trash2, 
    Printer, 
    RefreshCw, 
    X, 
    CheckCircle, 
    AlertCircle 
} from 'lucide-react';

import coverHeaderImg from '../photo/Al-Halim kofar.jpg';

// Helper functions for Names/IDs
const getStudentName = (p, studentsList = []) => {
    if (!p) return 'N/A';
    if (p.studentName) return p.studentName;
    if (p.fullName) return p.fullName;
    
    let st = p.Student || p.student;
    if (!st) {
        const sId = p.studentId || p.student_id;
        st = studentsList.find(s => String(s.id || s.studentId || s._id) === String(sId));
    }

    if (st) {
        const first = st.first_name || st.firstName || st.name || '';
        const last = st.last_name || st.lastName || '';
        const full = `${first} ${last}`.trim();
        if (full) return full;
    }

    return 'N/A';
};

const getStudentIdCode = (p, studentsList = []) => {
    if (!p) return '_____';
    let st = p.Student || p.student;
    if (!st) {
        const sId = p.studentId || p.student_id;
        st = studentsList.find(s => String(s.id || s.studentId || s._id) === String(sId));
    }
    return st ? (st.student_id_code || st.studentIdCode || st.student_id || st.studentId || '_____') : '_____';
};

const getClassName = (p, classesList = [], studentsList = []) => {
    if (!p) return 'N/A';
    if (typeof p.className === 'string' && p.className) return p.className;
    if (p.Class && (p.Class.className || p.Class.name)) return p.Class.className || p.Class.name;
    
    let cId = p.classId || p.class_id;

    if (!cId) {
        const sId = p.studentId || p.student_id;
        const st = (p.Student || p.student) || studentsList.find(s => String(s.id || s.studentId || s._id) === String(sId));
        if (st) {
            if (st.Class && (st.Class.className || st.Class.name)) return st.Class.className || st.Class.name;
            cId = st.classId || st.class_id;
        }
    }

    if (cId && Array.isArray(classesList)) {
        const found = classesList.find(c => String(c.id || c.classId || c._id) === String(cId));
        if (found) return found.className || found.name || found.class_name || found.title;
    }

    return 'N/A';
};

// Shift Detector - 4 Shift (M, N, A, E)
const getShiftName = (p, classesList = [], studentsList = []) => {
    let shiftVal = p?.shift || p?.Class?.shift || p?.Student?.shift;

    if (!shiftVal) {
        const sId = p?.studentId || p?.student_id;
        const st = studentsList.find(s => String(s.id || s.studentId || s._id) === String(sId));
        shiftVal = st?.shift || st?.Class?.shift;
    }

    if (!shiftVal) {
        const cId = p?.classId || p?.class_id;
        const cls = classesList.find(c => String(c.id || c.classId || c._id) === String(cId));
        shiftVal = cls?.shift;
    }

    if (!shiftVal) return 'M';

    const sUpper = String(shiftVal).toUpperCase();
    if (sUpper.includes('MORNING') || sUpper === 'M' || sUpper.includes('SUBAX')) return 'M';
    if (sUpper.includes('NOON') || sUpper === 'N' || sUpper.includes('DUHUR')) return 'N';
    if (sUpper.includes('AFTERNOON') || sUpper === 'A' || sUpper.includes('GALAB')) return 'A';
    if (sUpper.includes('NIGHT') || sUpper.includes('EVENING') || sUpper === 'E' || sUpper.includes('HABEEN')) return 'E';

    return 'M';
};

// Course / Subject Badge Detector
const getCourseBadge = (payment, classes, students) => {
    const className = getClassName(payment, classes, students);
    const course = payment?.course || payment?.subject || payment?.Student?.course || '';

    if (course) return course;
    
    const lowerClass = className.toLowerCase();
    if (lowerClass.includes('soomaali') || lowerClass.includes('somali')) return 'Soomaali';
    if (lowerClass.includes('english') || lowerClass.includes('ingiriis')) return 'English';
    if (lowerClass.includes('arabic') || lowerClass.includes('carabi')) return 'Arabic';
    if (lowerClass.includes('ict') || lowerClass.includes('computer')) return 'ICT / Computer';
    
    return className !== 'N/A' ? className : 'Soomaali';
};

// RECEIPT COMPONENT (A6 LANDSCAPE)
const AlHalimReceipt = ({ payment, classes, students, onClose }) => {
    const studentName = getStudentName(payment, students);
    const studentIdCode = getStudentIdCode(payment, students);
    const className = getClassName(payment, classes, students);
    const activeShift = getShiftName(payment, classes, students);
    const courseBadge = getCourseBadge(payment, classes, students);

    const allSections = [
        'A-0', 'A-1', 'A-2', 'B-1', 'B-2', 'C-1', 'C-2', 'SC', 'ICT', 
        'B-1aad', 'B-2aad', 'B-3aad', 'H&M'
    ];

    return (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex flex-col items-center justify-center p-4 overflow-y-auto">
            <style>
                {`
                    @media print {
                        @page {
                            size: A6 landscape;
                            margin: 0;
                        }
                        body * { visibility: hidden; }
                        #printable-receipt, #printable-receipt * { visibility: visible; }
                        #printable-receipt { 
                            position: fixed; 
                            left: 0; 
                            top: 0; 
                            width: 148mm; 
                            height: 105mm; 
                            border: none !important; 
                            box-shadow: none !important;
                            padding: 0 !important;
                            box-sizing: border-box;
                        }
                    }
                `}
            </style>

            <div className="mb-4 flex gap-3 print:hidden">
                <button 
                    onClick={() => window.print()}
                    className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase rounded-xl flex items-center gap-2 shadow-lg transition cursor-pointer"
                >
                    <Printer size={16} /> Print Receipt (A6 Landscape)
                </button>
                <button 
                    onClick={onClose}
                    className="px-5 py-2.5 bg-slate-700 hover:bg-slate-800 text-white font-black text-xs uppercase rounded-xl flex items-center gap-1 transition cursor-pointer"
                >
                    <X size={16} /> Close
                </button>
            </div>

            {/* A6 LANDSCAPE Container (148mm x 105mm) */}
            <div id="printable-receipt" className="w-[148mm] h-[105mm] bg-white border-[2px] border-slate-800 rounded-lg shadow-2xl text-slate-900 font-sans print:shadow-none print:w-[148mm] print:h-[105mm] print:m-0 overflow-hidden flex flex-col justify-between">
                
                <div>
                    <div className="w-full border-b border-slate-300 overflow-hidden mb-1 bg-white">
                        <img 
                            src={coverHeaderImg} 
                            alt="Al-Halim Header Cover" 
                            className="w-full h-auto block"
                        />
                    </div>

                    <div className="px-3">
                        <div className="text-center mb-1">
                            <span className="border border-slate-800 px-3 py-0.2 rounded font-black text-[9px] tracking-widest uppercase text-slate-900">
                                RECEIPT VOUCHER
                            </span>
                        </div>

                        <div className="space-y-1 font-bold text-[9.5px]">
                            {/* NAME & ID NO */}
                            <div className="flex justify-between items-end border-b border-dashed border-slate-400 pb-0.5">
                                <span>Name : <span className="font-black text-blue-950 uppercase ml-1 text-[10.5px]">{studentName}</span></span>
                                <span>ID No : <span className="font-black ml-0.5 text-slate-900">{studentIdCode}</span></span>
                            </div>

                            {/* CLASS & SECTIONS & BADGE */}
                            <div className="py-0.5 border-b border-dashed border-slate-400">
                                <div className="flex items-center gap-1 flex-wrap text-[8.5px] leading-tight">
                                    <span className="font-black text-slate-900 text-[9.5px] mr-1">Class :</span>
                                    
                                    {allSections.map((sec) => {
                                        const isSelected = className.toUpperCase().includes(sec.toUpperCase());
                                        return (
                                            <div key={sec} className="flex items-center gap-0.5 mr-1 my-0.2">
                                                <span className="font-bold text-slate-800">{sec}</span>
                                                <div className={`w-3 h-3 border border-slate-800 flex items-center justify-center text-[7.5px] font-black ${isSelected ? 'bg-slate-900 text-white' : 'bg-white'}`}>
                                                    {isSelected ? '✓' : ''}
                                                </div>
                                            </div>
                                        );
                                    })}

                                    <div className="ml-auto bg-blue-50 border border-blue-200 text-blue-900 font-extrabold px-1.5 py-0.2 rounded text-[8.5px]">
                                        {courseBadge}
                                    </div>
                                </div>
                            </div>

                            {/* SHIFT & DATE */}
                            <div className="flex justify-between items-center border-b border-dashed border-slate-400 py-0.5">
                                <div className="flex items-center gap-2">
                                    <span className="font-black text-slate-900 text-[9.5px]">Shift :</span>
                                    {['M', 'N', 'A', 'E'].map((s) => (
                                        <div key={s} className="flex items-center gap-0.5">
                                            <span className="font-bold text-[8.5px]">{s}</span>
                                            <div className={`w-3 h-3 border border-slate-800 flex items-center justify-center text-[7.5px] font-black ${activeShift === s ? 'bg-slate-900 text-white' : ''}`}>
                                                {activeShift === s ? '✓' : ''}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="text-[8.5px] font-bold">
                                    / <span className="underline font-black text-blue-950">{payment?.month_or_term || payment?.monthOrTerm || '27/july'}</span> Date
                                </div>
                            </div>

                            {/* FEE DETAILS */}
                            <div className="bg-slate-50 p-1.5 rounded border border-slate-200 grid grid-cols-4 gap-1 text-[8.5px] my-1">
                                <div><span className="text-slate-500 font-bold block">Fee Type:</span> <strong className="text-blue-950 text-[9px]">{payment?.fee_type || payment?.feeType || 'Month Fee'}</strong></div>
                                <div><span className="text-slate-500 font-bold block">Paid Amount:</span> <strong className="text-emerald-700 font-black text-[9.5px]">${Number(payment?.paid_amount ?? payment?.paidAmount ?? 0).toFixed(2)}</strong></div>
                                <div><span className="text-slate-500 font-bold block">Remaining:</span> <strong className="text-rose-600 font-black text-[9.5px]">${Number(payment?.remaining_amount ?? payment?.remainingAmount ?? 0).toFixed(2)}</strong></div>
                                <div><span className="text-slate-500 font-bold block">Receipt No:</span> <strong className="text-blue-700">{payment?.receipt_no || payment?.receiptNo}</strong></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* FOOTER & STAMP */}
                <div className="p-2.5 pt-0.5 flex justify-between items-end border-t border-slate-800">
                    <div className="text-[6.5px] font-bold text-slate-700 space-y-0.2">
                        <p className="tracking-tighter">615325628 / 618569524 / 617861329 / 611021230 / 612249472</p>
                        <div className="flex items-center gap-1 font-black text-slate-900 text-[7px]">
                            <span>💬 📸 📘 AL-HALIM SCHOOL</span>
                        </div>
                    </div>

                    <div className="flex flex-col items-center">
                        <div className="w-10 h-10 border-2 border-blue-800 rounded-full flex flex-col items-center justify-center text-blue-900 font-black rotate-[-10deg] opacity-90 p-0.2">
                            <span className="text-[4px] tracking-widest uppercase">AL-HALIM</span>
                            <span className="text-[7.5px] font-black text-blue-900 border-y border-blue-800 w-full text-center my-0.2">PAID</span>
                            <span className="text-[3.5px]">LANGUAGES</span>
                        </div>
                        
                        <div className="text-right mt-0.2">
                            <span className="text-[7.5px] font-bold text-slate-800">Signature: <span className="underline font-serif italic text-blue-900">Al-Halim</span></span>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

// MAIN COMPONENT
const StudentFees = () => {
    const [classes, setClasses] = useState([]);
    const [payments, setPayments] = useState([]);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingPaymentId, setEditingPaymentId] = useState(null);
    const [deletePaymentId, setDeletePaymentId] = useState(null);

    const [formData, setFormData] = useState({
        classId: '',
        studentId: '',
        feeType: 'Month Fee',
        monthOrTerm: new Date().toISOString().split('T')[0],
        amountDue: '',
        paidAmount: '',
        remainingAmount: '',
        paymentMethod: 'EVC Plus',
        transactionId: ''
    });

    const [selectedReceipt, setSelectedReceipt] = useState(null);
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

    const fetchClasses = async () => {
        try {
            const resClasses = await axios.get('http://localhost:5000/api/classes', getAxiosConfig());
            setClasses(resClasses.data.data || resClasses.data || []);
        } catch (err) {
            console.error("Error fetching classes:", err);
        }
    };

    const fetchPayments = async () => {
        setLoading(true);
        try {
            const res = await axios.get('http://localhost:5000/api/payments/all', getAxiosConfig());
            if (res.data.success || Array.isArray(res.data) || res.data.data) {
                setPayments(res.data.data || res.data || []);
            }
        } catch (err) {
            showToast("Waa la soo jiidi waayay xogta lacagaha!", "error");
        } finally {
            setLoading(false);
        }
    };

    const fetchStudents = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/students', getAxiosConfig());
            setStudents(res.data.data || res.data || []);
        } catch (err) {
            console.error("Error fetching students:", err);
        }
    };

    useEffect(() => {
        fetchClasses();
        fetchPayments();
        fetchStudents();
    }, []);

    const handleClassChange = (e) => {
        const selectedClassId = e.target.value;
        setFormData(prev => ({
            ...prev,
            classId: selectedClassId,
            studentId: ''
        }));
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        
        setFormData(prev => {
            const updated = { ...prev, [name]: value };

            if (name === 'amountDue' || name === 'paidAmount') {
                const due = Number(name === 'amountDue' ? value : prev.amountDue) || 0;
                const paid = Number(name === 'paidAmount' ? value : prev.paidAmount) || 0;
                updated.remainingAmount = Math.max(0, due - paid);
            }

            return updated;
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.classId) {
            showToast("Fadhlan dooro class-ka / fasalka!", "error");
            return;
        }

        if (!formData.studentId) {
            showToast("Fadhlan dooro ardayga!", "error");
            return;
        }

        setLoading(true);

        const selectedStudent = students.find(s => String(s.id || s.studentId || s._id) === String(formData.studentId));
        const autoShift = selectedStudent?.shift || selectedStudent?.Class?.shift || 'M';

        const payload = {
            ...formData,
            shift: autoShift,
            student_id: formData.studentId,
            studentId: formData.studentId,
            class_id: formData.classId,
            classId: formData.classId,
            fee_type: formData.feeType,
            feeType: formData.feeType,
            month_or_term: formData.monthOrTerm,
            monthOrTerm: formData.monthOrTerm,
            amount_due: formData.amountDue,
            amountDue: formData.amountDue,
            paid_amount: formData.paidAmount,
            paidAmount: formData.paidAmount,
            remaining_amount: formData.remainingAmount,
            remainingAmount: formData.remainingAmount,
            payment_method: formData.paymentMethod,
            paymentMethod: formData.paymentMethod,
            transaction_id: formData.transactionId
        };

        try {
            let savedReceiptData = null;

            if (editingPaymentId) {
                const res = await axios.put(`http://localhost:5000/api/payments/update/${editingPaymentId}`, payload, getAxiosConfig());
                if (res.data.success || res.data) {
                    savedReceiptData = res.data.data || res.data;
                    showToast("Xogta lacagta waa la cusboonaysiiyay! ✏️✅");
                }
            } else {
                const res = await axios.post('http://localhost:5000/api/payments/collect', payload, getAxiosConfig());
                if (res.data.success || res.data) {
                    savedReceiptData = res.data.data || res.data;
                    showToast("Lacag bixinta waa la kaydiyay! 💵✅");
                }
            }

            const receiptToShow = savedReceiptData || {
                ...payload,
                Student: selectedStudent,
                receipt_no: `REC-${Date.now().toString().slice(-6)}`,
                created_at: new Date().toISOString()
            };

            resetForm();
            await fetchPayments();
            setSelectedReceipt(receiptToShow);

        } catch (err) {
            showToast(err.response?.data?.message || "Cillad ayaa dhacday!", "error");
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (item) => {
        setEditingPaymentId(item.id || item.paymentId);
        
        let selectedClassId = item.classId || item.class_id || (item.Class && (item.Class.id || item.Class.classId || item.Class._id)) || '';
        let selectedStudentId = item.studentId || item.student_id || (item.Student && (item.Student.id || item.Student.studentId || item.Student._id)) || '';

        if (!selectedClassId && selectedStudentId) {
            const foundSt = students.find(s => String(s.id || s.studentId || s._id) === String(selectedStudentId));
            if (foundSt) {
                selectedClassId = foundSt.classId || foundSt.class_id || (foundSt.Class && (foundSt.Class.id || foundSt.Class.classId));
            }
        }

        setFormData({
            classId: String(selectedClassId || ''),
            studentId: String(selectedStudentId || ''),
            feeType: item.feeType || item.fee_type || 'Month Fee',
            monthOrTerm: item.monthOrTerm || item.month_or_term || new Date().toISOString().split('T')[0],
            amountDue: item.amountDue ?? item.amount_due ?? '',
            paidAmount: item.paidAmount ?? item.paid_amount ?? '',
            remainingAmount: item.remainingAmount ?? item.remaining_amount ?? '',
            paymentMethod: item.paymentMethod || item.payment_method || 'EVC Plus',
            transactionId: item.transactionId || item.transaction_id || ''
        });
        
        setIsFormOpen(true);
    };

    const openDeleteModal = (id) => {
        setDeletePaymentId(id);
    };

    const confirmDelete = async () => {
        if (!deletePaymentId) return;

        try {
            const res = await axios.delete(`http://localhost:5000/api/payments/delete/${deletePaymentId}`, getAxiosConfig());
            if (res.data.success || res.status === 200) {
                showToast("Lacag bixinta waa la tirtiray! 🗑️");
                fetchPayments();
            }
        } catch (err) {
            showToast("Waa la tirtiri waayay lacagta!", "error");
        } finally {
            setDeletePaymentId(null);
        }
    };

    const resetForm = () => {
        setFormData({
            classId: '',
            studentId: '',
            feeType: 'Month Fee',
            monthOrTerm: new Date().toISOString().split('T')[0],
            amountDue: '',
            paidAmount: '',
            remainingAmount: '',
            paymentMethod: 'EVC Plus',
            transactionId: ''
        });
        setEditingPaymentId(null);
        setIsFormOpen(false);
    };

    const filteredStudentsByClass = students.filter(s => {
        if (!formData.classId) return true;
        const sClassId = s.classId || s.class_id || (s.Class && (s.Class.id || s.Class.classId || s.Class._id));
        return String(sClassId) === String(formData.classId);
    });

    const filteredPayments = payments.filter(p => {
        const studentName = getStudentName(p, students).toLowerCase();
        const receipt = (p.receipt_no || p.receiptNo || '').toLowerCase();
        const className = getClassName(p, classes, students).toLowerCase();
        return studentName.includes(searchQuery.toLowerCase()) || 
               receipt.includes(searchQuery.toLowerCase()) || 
               className.includes(searchQuery.toLowerCase());
    });

    return (
        <div className="p-8 bg-slate-50 min-h-screen space-y-8 pb-32">
            
            {toast.show && (
                <div className={`fixed top-6 right-6 z-50 px-6 py-3.5 rounded-[15px] font-bold shadow-lg text-sm flex items-center gap-2 ${toast.type === 'error' ? 'bg-rose-600 text-white' : 'bg-emerald-600 text-white'}`}>
                    {toast.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle size={18} />}
                    {toast.message}
                </div>
            )}

            {/* Top Bar */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-800 uppercase tracking-wide flex items-center gap-2">
                        <DollarSign className="text-emerald-600" size={32} /> Student Fee Management
                    </h1>
                    <p className="text-slate-400 font-semibold text-sm">Maamulka Lacagaha iyo Risiidhada Ardayda Dugsiga Al-Halim</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={fetchPayments} className="p-3 bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 rounded-[18px] transition cursor-pointer">
                        <RefreshCw size={18} />
                    </button>
                    <button 
                        onClick={() => { resetForm(); setIsFormOpen(true); }}
                        className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm uppercase rounded-[18px] shadow-md flex items-center gap-2 transition cursor-pointer"
                    >
                        <Plus size={18} /> Collect New Fee
                    </button>
                </div>
            </div>

            {/* Search Input */}
            <div className="bg-white p-4 rounded-[20px] shadow-sm border border-slate-200/80 flex items-center gap-3">
                <Search size={20} className="text-slate-400 ml-2" />
                <input 
                    type="text" 
                    placeholder="Raadi magaca ardayga, Fasalka ama Receipt No..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-transparent outline-none font-semibold text-slate-700 text-sm"
                />
            </div>

            {/* Payments Table */}
            <div className="bg-white rounded-[25px] shadow-md border border-slate-200/60 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-800 text-slate-200 uppercase text-[11px] font-black tracking-wider">
                            <tr>
                                <th className="p-4 pl-6">Receipt No</th>
                                <th className="p-4">Ardayga</th>
                                <th className="p-4">Class</th>
                                <th className="p-4">Fee Type</th>
                                <th className="p-4">Amount Due</th>
                                <th className="p-4">Paid</th>
                                <th className="p-4">Remaining</th>
                                <th className="p-4">Method</th>
                                <th className="p-4 pr-6 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-semibold text-slate-700 text-sm">
                            {loading ? (
                                <tr><td colSpan="9" className="p-8 text-center font-bold text-slate-400">Loading payments...</td></tr>
                            ) : filteredPayments.length === 0 ? (
                                <tr><td colSpan="9" className="p-8 text-center font-bold text-slate-400">Wax xog ah maanta la ma helin!</td></tr>
                            ) : (
                                filteredPayments.map((p) => {
                                    const cName = getClassName(p, classes, students);
                                    const sName = getStudentName(p, students);
                                    
                                    return (
                                        <tr key={p.id || p.paymentId} className="hover:bg-slate-50 transition">
                                            <td className="p-4 pl-6 font-bold text-blue-600">{p.receipt_no || p.receiptNo}</td>
                                            <td className="p-4 font-bold text-slate-800">{sName}</td>
                                            <td className="p-4 font-bold text-indigo-700">{cName}</td>
                                            <td className="p-4">{p.fee_type || p.feeType} <span className="text-xs text-slate-400">({p.month_or_term || p.monthOrTerm})</span></td>
                                            <td className="p-4 font-bold">${Number(p.amount_due ?? p.amountDue ?? 0).toFixed(2)}</td>
                                            <td className="p-4 text-emerald-600 font-bold">${Number(p.paid_amount ?? p.paidAmount ?? 0).toFixed(2)}</td>
                                            <td className="p-4 text-rose-500 font-bold">${Number(p.remaining_amount ?? p.remainingAmount ?? 0).toFixed(2)}</td>
                                            <td className="p-4">{p.payment_method || p.paymentMethod}</td>
                                            <td className="p-4 pr-6">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button onClick={() => setSelectedReceipt(p)} className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg transition cursor-pointer" title="Print Receipt">
                                                        <Printer size={16} />
                                                    </button>
                                                    <button onClick={() => handleEdit(p)} className="p-2 bg-slate-100 text-slate-600 hover:bg-amber-50 hover:text-amber-600 rounded-lg transition cursor-pointer" title="Edit">
                                                        <Edit size={16} />
                                                    </button>
                                                    <button onClick={() => openDeleteModal(p.id || p.paymentId)} className="p-2 bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-600 rounded-lg transition cursor-pointer" title="Delete">
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Print Receipt Modal */}
            {selectedReceipt && (
                <AlHalimReceipt payment={selectedReceipt} classes={classes} students={students} onClose={() => setSelectedReceipt(null)} />
            )}

            {/* FORM MODAL */}
            {isFormOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-3xl rounded-3xl overflow-hidden shadow-2xl relative border border-slate-100">
                        
                        <div className="bg-[#1e293b] text-white px-8 py-5 flex items-center justify-between">
                            <h2 className="text-base font-black tracking-wide uppercase flex items-center gap-2">
                                💵 {editingPaymentId ? 'UPDATE STUDENT FEE' : 'COLLECT STUDENT FEE'}
                            </h2>
                            <button 
                                onClick={resetForm}
                                className="text-slate-400 hover:text-white transition cursor-pointer p-1 rounded-lg hover:bg-slate-700"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-8 space-y-6">
                            
                            {/* ROW 1: CLASS / FASAL & ARDAYGA */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-2">
                                        CLASS / FASAL
                                    </label>
                                    <select
                                        name="classId"
                                        value={formData.classId}
                                        onChange={handleClassChange}
                                        className="w-full bg-[#f8fafc] border border-slate-200 text-slate-800 rounded-2xl p-4 font-bold text-sm outline-none focus:border-blue-500 focus:bg-white transition"
                                    >
                                        <option value="">Dhammaan Fasallada</option>
                                        {classes.map(c => (
                                            <option key={c.id || c.classId || c._id} value={String(c.id || c.classId || c._id)}>
                                                {c.className || c.name || c.class_name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-2">
                                        ARDAYGA
                                    </label>
                                    <select
                                        name="studentId"
                                        value={formData.studentId}
                                        onChange={handleInputChange}
                                        className={`w-full border rounded-2xl p-4 font-bold text-sm outline-none transition ${!formData.classId ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed' : 'bg-[#f8fafc] border-slate-200 text-slate-800 focus:border-blue-500 focus:bg-white'}`}
                                        disabled={!formData.classId}
                                    >
                                        <option value="">-- Dooro Ardayga --</option>
                                        {filteredStudentsByClass.map(s => {
                                            const name = `${s.first_name || s.firstName || s.name || ''} ${s.last_name || s.lastName || ''}`.trim();
                                            return (
                                                <option key={s.id || s.studentId || s._id} value={String(s.id || s.studentId || s._id)}>
                                                    {name} ({s.student_id_code || s.studentIdCode || 'No-ID'})
                                                </option>
                                            );
                                        })}
                                    </select>
                                </div>
                            </div>

                            {/* ROW 2: FEE TYPE & TAARIIX / MONTH */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-2">
                                        FEE TYPE
                                    </label>
                                    <select
                                        name="feeType"
                                        value={formData.feeType}
                                        onChange={handleInputChange}
                                        className="w-full bg-[#f8fafc] border border-slate-200 text-slate-800 rounded-2xl p-4 font-bold text-sm outline-none focus:border-blue-500 focus:bg-white transition"
                                    >
                                        <option value="Month Fee">Month Fee</option>
                                        <option value="Registration Fee">Registration Fee</option>
                                        <option value="Exam Fee">Exam Fee</option>
                                        <option value="Books / Material">Books / Material</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-2">
                                        TAARIIX / MONTH
                                    </label>
                                    <input
                                        type="date"
                                        name="monthOrTerm"
                                        value={formData.monthOrTerm}
                                        onChange={handleInputChange}
                                        className="w-full bg-[#f8fafc] border border-slate-200 text-slate-800 rounded-2xl p-4 font-bold text-sm outline-none focus:border-blue-500 focus:bg-white transition"
                                    />
                                </div>
                            </div>

                            {/* ROW 3: AMOUNT DUE, PAID, REMAINING */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div>
                                    <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-2">
                                        AMOUNT DUE ($)
                                    </label>
                                    <input
                                        type="number"
                                        name="amountDue"
                                        value={formData.amountDue}
                                        onChange={handleInputChange}
                                        placeholder="0.00"
                                        className="w-full bg-[#f8fafc] border border-slate-200 text-slate-800 rounded-2xl p-4 font-bold text-sm outline-none focus:border-blue-500 focus:bg-white transition"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-2">
                                        PAID AMOUNT ($)
                                    </label>
                                    <input
                                        type="number"
                                        name="paidAmount"
                                        value={formData.paidAmount}
                                        onChange={handleInputChange}
                                        placeholder="0.00"
                                        className="w-full bg-[#f8fafc] border border-slate-200 text-slate-800 rounded-2xl p-4 font-bold text-sm outline-none focus:border-blue-500 focus:bg-white transition"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-2">
                                        REMAINING ($)
                                    </label>
                                    <input
                                        type="number"
                                        name="remainingAmount"
                                        value={formData.remainingAmount}
                                        readOnly
                                        placeholder="0.00"
                                        className="w-full bg-slate-100 border border-slate-200 text-rose-600 rounded-2xl p-4 font-black text-sm outline-none cursor-not-allowed"
                                    />
                                </div>
                            </div>

                            {/* ROW 4: PAYMENT METHOD & TRANSACTION ID */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-2">
                                        PAYMENT METHOD
                                    </label>
                                    <select
                                        name="paymentMethod"
                                        value={formData.paymentMethod}
                                        onChange={handleInputChange}
                                        className="w-full bg-[#f8fafc] border border-slate-200 text-slate-800 rounded-2xl p-4 font-bold text-sm outline-none focus:border-blue-500 focus:bg-white transition"
                                    >
                                        <option value="EVC Plus">EVC Plus</option>
                                        <option value="Cash">Cash</option>
                                        <option value="Zaad">Zaad</option>
                                        <option value="Sahal">Sahal</option>
                                        <option value="E-Dahab">E-Dahab</option>
                                        <option value="Bank Transfer">Bank Transfer</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-2">
                                        TRANSACTION ID (OPTIONAL)
                                    </label>
                                    <input
                                        type="text"
                                        name="transactionId"
                                        value={formData.transactionId}
                                        onChange={handleInputChange}
                                        placeholder="e.g. TXN98765"
                                        className="w-full bg-[#f8fafc] border border-slate-200 text-slate-800 rounded-2xl p-4 font-bold text-sm outline-none focus:border-blue-500 focus:bg-white transition"
                                    />
                                </div>
                            </div>

                            {/* BUTTONS */}
                            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    className="px-6 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm uppercase rounded-2xl transition cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="px-8 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm uppercase rounded-2xl shadow-lg transition cursor-pointer flex items-center gap-2"
                                >
                                    {loading ? 'Saving...' : editingPaymentId ? 'Update Fee' : 'Save & Print Receipt'}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}

            {/* DELETE CONFIRMATION MODAL (BOX YAR OO STYLED AH) */}
            {deletePaymentId && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-slate-100 text-center space-y-5">
                        
                        {/* Icon-ka Digniinta */}
                        <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
                            <Trash2 size={32} />
                        </div>

                        {/* Qoraalka */}
                        <div className="space-y-1">
                            <h3 className="text-base font-black text-slate-800 uppercase tracking-wide">
                                mamule mahubtaa inaad tirtirto lacagtan
                            </h3>
                            <p className="text-xs font-bold text-slate-400">
                                Khadkan dib looma soo celin karo marka aad tirtirto.
                            </p>
                        </div>

                        {/* Batoonnada Cancel & Confirm */}
                        <div className="flex items-center justify-center gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setDeletePaymentId(null)}
                                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs uppercase rounded-2xl transition cursor-pointer"
                            >
                               Maya, Kanoqo
                            </button>
                            <button
                                type="button"
                                onClick={confirmDelete}
                                className="flex-1 py-3 bg-rose-600 hover:bg-rose-700 text-white font-black text-xs uppercase rounded-2xl shadow-lg transition cursor-pointer"
                            >
                                Haa, Tirtir
                            </button>
                        </div>

                    </div>
                </div>
            )}

        </div>
    );
};

export default StudentFees;