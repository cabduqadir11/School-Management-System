import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
    Edit,
    Trash2,
    User,
    Users,
    Calendar,
    Search,
    Printer,
    RefreshCw,
    Save,
    X
} from 'lucide-react';

const API_BASE = 'http://localhost:5000/api';

const FlawlessAttendanceSystem = () => {
    // --- BASIC STATES ---
    const [attendanceType, setAttendanceType] = useState('student'); // 'student' | 'teacher'
    const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);

    // --- DYNAMIC CLASSES STATES ---
    const [classes, setClasses] = useState([]);
    const [selectedClassId, setSelectedClassId] = useState('');
    const [selectedShift, setSelectedShift] = useState('Morning');

    const [searchQuery, setSearchQuery] = useState('');
    const [isHistoryMode, setIsHistoryMode] = useState(false);

    // --- DATA STATES ---
    const [usersList, setUsersList] = useState([]);
    const [attendanceRecord, setAttendanceRecord] = useState({});
    const [absenceReasons, setAbsenceReasons] = useState({});
    const [loading, setLoading] = useState(false);

    // --- EDIT & ZOOM STATES ---
    const [editingUserId, setEditingUserId] = useState(null);
    const [editForm, setEditForm] = useState({ status: 'Present', reason: '' });
    const [previewImage, setPreviewImage] = useState(null);

    // --- TOAST ALERTS ---
    const [toast, setToast] = useState({ show: false, type: '', text: '' });
    const showToast = useCallback((text, type = 'success') => {
        setToast({ show: true, type, text });
        setTimeout(() => {
            setToast({ show: false, type: '', text: '' });
        }, 4000);
    }, []);

    // Helper mideeya aqoonsiga ardayga / macallinka
    const getUserId = useCallback((u) => {
        if (!u) return '';
        return String(u.studentId || u.teacherID || u.userId || u.id || u._id || '').trim();
    }, []);

    // --- AUTH TOKEN & CONFIG ---
    const getAuthToken = () => {
        let token = localStorage.getItem('token');
        if (!token) {
            const savedUser = localStorage.getItem('user');
            if (savedUser) {
                try {
                    const parsedUser = JSON.parse(savedUser);
                    token = parsedUser.token || parsedUser.jwt || null;
                } catch (e) {
                    console.error('Cilad akhrinta localStorage:', e);
                }
            }
        }
        if (token && token.startsWith('"') && token.endsWith('"')) {
            token = token.slice(1, -1);
        }
        return token ? token.trim() : '';
    };

    const getAxiosConfig = useCallback(() => {
        const token = getAuthToken();
        return {
            headers: token ? { Authorization: `Bearer ${token}` } : {}
        };
    }, []);

    // --- 1. FETCH CLASSES ---
    const fetchClasses = useCallback(async () => {
        try {
            const res = await axios.get(`${API_BASE}/classes`, getAxiosConfig());
            const rawClasses = Array.isArray(res.data?.data)
                ? res.data.data
                : Array.isArray(res.data)
                    ? res.data
                    : [];
            setClasses(rawClasses);

            if (rawClasses.length > 0) {
                setSelectedClassId((prev) => {
                    if (prev) return prev;
                    const firstId = String(rawClasses[0].id || rawClasses[0]._id || '');
                    if (rawClasses[0].shift) {
                        setSelectedShift(rawClasses[0].shift);
                    }
                    return firstId;
                });
            }
        } catch (err) {
            if (err.response?.status === 401) {
                showToast('Fadlan hubi inaad ku jirto xisaab leh ogolaansho (Unauthorized)!', 'error');
            } else {
                showToast('Waa la keeni waayay liiska fasallada!', 'error');
            }
        }
    }, [getAxiosConfig, showToast]);

    useEffect(() => {
        fetchClasses();
    }, [fetchClasses]);

    // --- 2. FETCH USERS & HISTORY IN SYNC ---
    const loadAttendanceWorkspace = useCallback(async () => {
        if (attendanceType === 'student' && !selectedClassId) {
            setUsersList([]);
            setAttendanceRecord({});
            setAbsenceReasons({});
            setIsHistoryMode(false);
            return;
        }

        setLoading(true);
        try {
            const usersParams = new URLSearchParams({
                shift: selectedShift,
                attendanceType
            });
            if (attendanceType === 'student' && selectedClassId) {
                usersParams.set('classId', selectedClassId);
            }

            const historyParams = new URLSearchParams({
                date,
                attendanceType
            });
            if (attendanceType === 'student' && selectedClassId) {
                historyParams.set('classId', selectedClassId);
            } else if (attendanceType === 'teacher' && selectedShift) {
                historyParams.set('shift', selectedShift);
            }

            const [usersRes, historyRes] = await Promise.allSettled([
                axios.get(`${API_BASE}/attendance/users?${usersParams.toString()}`, getAxiosConfig()),
                date
                    ? axios.get(`${API_BASE}/attendance/history?${historyParams.toString()}`, getAxiosConfig())
                    : Promise.resolve({ data: { success: true, data: [] } })
            ]);

            if (usersRes.status === 'rejected') {
                const statusCode = usersRes.reason?.response?.status;
                if (statusCode === 401) {
                    showToast('401 Unauthorized: Fadlan hubi token-kaaga ama doorkaaga!', 'error');
                } else {
                    showToast('Waa la waayay liiska dadka la xaadirinayo sxb!', 'error');
                }
                setUsersList([]);
                setAttendanceRecord({});
                setAbsenceReasons({});
                setIsHistoryMode(false);
                return;
            }

            const rawUsers = Array.isArray(usersRes.value.data?.data)
                ? usersRes.value.data.data
                : Array.isArray(usersRes.value.data)
                    ? usersRes.value.data
                    : [];

            setUsersList(rawUsers);

            const initialRecord = {};
            const initialReasons = {};
            rawUsers.forEach((u) => {
                const uid = getUserId(u);
                if (uid) {
                    initialRecord[uid] = 'Present';
                    initialReasons[uid] = '';
                }
            });

            let hasHistory = false;
            if (historyRes.status === 'fulfilled') {
                const histData = historyRes.value.data;
                const records = Array.isArray(histData?.data)
                    ? histData.data
                    : Array.isArray(histData)
                        ? histData
                        : [];

                if (records.length > 0) {
                    hasHistory = true;
                    records.forEach((item) => {
                        const uid = String(
                            item.userId || item.studentId || item.teacherID || item.id || ''
                        ).trim();
                        if (uid) {
                            if (item.status) initialRecord[uid] = item.status;
                            if (item.reason) initialReasons[uid] = item.reason;
                        }
                    });
                }
            } else if (historyRes.reason?.response?.status === 401) {
                console.warn('Fetch History 401 Unauthorized:', historyRes.reason);
            }

            setIsHistoryMode(hasHistory);
            setAttendanceRecord(initialRecord);
            setAbsenceReasons(initialReasons);
            setEditingUserId(null);
        } finally {
            setLoading(false);
        }
    }, [attendanceType, selectedClassId, selectedShift, date, getAxiosConfig, getUserId, showToast]);

    useEffect(() => {
        loadAttendanceWorkspace();
    }, [loadAttendanceWorkspace]);

    const handleClassChange = (e) => {
        const classId = e.target.value;
        setSelectedClassId(classId);
        const found = classes.find((c) => String(c.id || c._id) === String(classId));
        if (found?.shift) {
            setSelectedShift(found.shift);
        }
    };

    const handleStatusChange = (userId, status) => {
        if (isHistoryMode) {
            showToast(
                'Xogtan waa History! Haddii aad rabto inaad beddesho, isticmaal Edit Icon-ka',
                'error'
            );
            return;
        }
        setAttendanceRecord((prev) => ({ ...prev, [userId]: status }));
    };

    const handleReasonChange = (userId, reason) => {
        setAbsenceReasons((prev) => ({ ...prev, [userId]: reason }));
    };

    // --- SAVE ATTENDANCE ---
   const handleSaveAttendance = async () => {
    if (usersList.length === 0) {
        showToast('Ma jiraan dad la xaadiriyo oo la kaydiyo!', 'error');
        return;
    }

    setLoading(true);
    try {
        const records = usersList
            .map((u) => {
                const userId = getUserId(u);
                if (!userId) return null;
                const status = attendanceRecord[userId] || 'Present';
                return {
                    userId,
                    status,
                    reason: status === 'Absent' ? (absenceReasons[userId] || '').trim() : ''
                };
            })
            .filter(Boolean);

        const payload = {
            date,
            classId: attendanceType === 'student' ? selectedClassId : null,
            shift: selectedShift,
            attendanceType,
            attendanceRecords: records
        };

        const res = await axios.post(`${API_BASE}/attendance/save`, payload, getAxiosConfig());
        if (res.data?.success || res.status === 200 || res.status === 201) {
            showToast('Xaadiradii si guul leh ayaa loo kaydiyay!');

            // Xaqiiji in status-yada la kaydiyay (Absent / Late / Present) ay sii jiraan
            const savedMap = {};
            const savedReasons = {};
            records.forEach((r) => {
                savedMap[r.userId] = r.status;
                savedReasons[r.userId] = r.reason;
            });

            setAttendanceRecord((prev) => ({ ...prev, ...savedMap }));
            setAbsenceReasons((prev) => ({ ...prev, ...savedReasons }));
            setIsHistoryMode(true);
        }
    } catch (error) {
        showToast(
            error.response?.data?.message ||
                'Cilad baa dhacday marka la kaydinayay xaadirada sxb.',
            'error'
        );
    } finally {
        setLoading(false);
    }
};

    // --- EDIT / UPDATE ATTENDANCE ---
    const handleStartEdit = (user) => {
        const userId = getUserId(user);
        setEditingUserId(userId);
        setEditForm({
            status: attendanceRecord[userId] || user.status || 'Present',
            reason: absenceReasons[userId] || user.reason || ''
        });
    };

    const handleSaveUpdate = async (userId) => {
        if (!userId) {
            showToast('Cillad: ID-ga isticmaalaha lama helin!', 'error');
            return;
        }

        setLoading(true);
        try {
            const payload = {
                date,
                classId: attendanceType === 'student' ? selectedClassId : null,
                shift: selectedShift,
                status: editForm.status,
                reason: editForm.status === 'Absent' ? editForm.reason : '',
                attendanceType
            };

            const res = await axios.put(
                `${API_BASE}/attendance/update/${encodeURIComponent(userId)}`,
                payload,
                getAxiosConfig()
            );

            if (res.status === 200 || res.data?.success) {
                showToast('Xaadirada si guul leh ayaa loo cusboonaysiiyay!', 'success');
                setAttendanceRecord((prev) => ({ ...prev, [userId]: editForm.status }));
                setAbsenceReasons((prev) => ({
                    ...prev,
                    [userId]: editForm.status === 'Absent' ? editForm.reason : ''
                }));
                setEditingUserId(null);
                await loadAttendanceWorkspace();
            }
        } catch (error) {
            const status = error.response?.status;
            if (status === 404) {
                showToast(error.response?.data?.message || 'Xogta xaadirada ee qofkan lama helin!', 'error');
            } else if (status === 401) {
                showToast('Fadlan dib u soo gal (Unauthorized)!', 'error');
            } else if (status === 403) {
                showToast(error.response?.data?.message || 'Ma lihid idman aad wax ka beddesho!', 'error');
            } else {
                showToast(error.response?.data?.message || 'Waa la cusboonaysiin waayay xaadirada!', 'error');
            }
        } finally {
            setLoading(false);
        }
    };

    // --- DELETE USER ---
    const handleDeleteUser = async (userId) => {
        if (!window.confirm('Ma hubtaa sxb in aad tirtirto isticmaalahan? Dib looma soo celin karo!')) {
            return;
        }

        setLoading(true);
        try {
            const endpoint =
                attendanceType === 'student'
                    ? `${API_BASE}/students/${encodeURIComponent(userId)}`
                    : `${API_BASE}/teachers/${encodeURIComponent(userId)}`;

            const res = await axios.delete(endpoint, getAxiosConfig());
            if (res.status === 200 || res.data?.success) {
                showToast('Waa la tirtiray isticmaalaha!', 'success');
                await loadAttendanceWorkspace();
            }
        } catch (error) {
            showToast(
                error.response?.data?.message || 'Waa la tirtiri waayay isticmaalaha sxb!',
                'error'
            );
        } finally {
            setLoading(false);
        }
    };

    // --- STATS CALCULATION ---
    const calculateStats = (user) => {
        const userId = getUserId(user);
        const currentStatus =
            editingUserId === userId ? editForm.status : attendanceRecord[userId] || 'Present';

        const previousAbsents = Number(user.absentCount || 0);
        const previousLates = Number(user.lateCount || 0);
        const previousPresents = Number(user.presentCount || 0);

        const totalAbsents = previousAbsents + (currentStatus === 'Absent' ? 1 : 0);
        const totalLates = previousLates + (currentStatus === 'Late' ? 1 : 0);
        const totalPresents = previousPresents + (currentStatus === 'Present' ? 1 : 0);

        const penalty = totalAbsents * 5 + totalLates * 1;
        const bonus = totalPresents >= 5 ? Math.floor(totalPresents / 5) * 0.5 : 0;

        let rate = 100 - penalty + bonus;
        if (rate > 100) rate = 100;
        if (rate < 0) rate = 0;

        return {
            presentRate: Number(rate.toFixed(1)),
            absentCount: totalAbsents,
            lateCount: totalLates
        };
    };

    // --- PRINT REPORT ---
    const handlePrintReport = (user) => {
        const stats = calculateStats(user);
        const userId = getUserId(user);
        const reasonText = absenceReasons[userId]
            ? `<p><b>Sababta Maqnaanshaha:</b> ${absenceReasons[userId]}</p>`
            : '';
        const printWindow = window.open('', '_blank');
        if (!printWindow) return;

        printWindow.document.write(`
            <html>
            <head>
                <title>Report - ${user.firstName || ''}</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 36px; color: #1e293b; background: #fff; }
                    .card { border: 2px solid #2563eb; padding: 28px; border-radius: 12px; max-width: 560px; margin: 0 auto; }
                    .header { text-align: center; border-bottom: 2px solid #f1f5f9; padding-bottom: 14px; margin-bottom: 18px; }
                    .row { display: flex; justify-content: space-between; margin: 10px 0; font-size: 15px; }
                </style>
            </head>
            <body>
                <div class="card">
                    <div class="header">
                        <h2>DUGSIGA AL-HALIM</h2>
                        <p>Warbixinta Xaadirada (Attendance Report)</p>
                    </div>
                    <div class="row"><span><b>Magaca:</b></span> <span>${user.firstName || ''} ${user.lastName || ''}</span></div>
                    <div class="row"><span><b>ID:</b></span> <span>${userId}</span></div>
                    <div class="row"><span><b>Nooca:</b></span> <span style="text-transform: capitalize;">${attendanceType}</span></div>
                    <hr style="border:0; border-top:1px solid #e2e8f0; margin:18px 0;"/>
                    <div class="row"><span>Boqolleyda Xaadirista:</span> <b>${stats.presentRate}%</b></div>
                    <div class="row"><span>Wadarta Maqnaanshaha:</span> <b>${stats.absentCount} Maalmood</b></div>
                    <div class="row"><span>Wadarta Soo-daahidda:</span> <b>${stats.lateCount} Maalmood</b></div>
                    ${reasonText}
                </div>
                <script>window.print(); window.close();</script>
            </body>
            </html>
        `);
        printWindow.document.close();
    };

    const filteredUsers = usersList.filter((u) => {
        const fullName = `${u.firstName || ''} ${u.lastName || ''} ${getUserId(u)}`.toLowerCase();
        return fullName.includes(searchQuery.toLowerCase());
    });

    return (
        <div className="p-6 sm:p-8 bg-slate-50 min-h-screen space-y-8 pb-32">
            {/* TOAST ALERTS */}
            {toast.show && (
                <div
                    className={`fixed top-6 right-6 z-50 px-6 py-3.5 rounded-2xl font-bold shadow-lg text-sm transition ${
                        toast.type === 'success'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-white text-rose-600 border border-rose-200'
                    }`}
                >
                    {toast.text}
                </div>
            )}

            {/* PHOTO PREVIEW MODAL */}
            {previewImage && (
                <div
                    onClick={() => setPreviewImage(null)}
                    className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 cursor-pointer"
                >
                    <div className="bg-white p-2 rounded-3xl shadow-2xl max-w-sm">
                        <img
                            src={previewImage}
                            alt="Profile Preview"
                            className="max-w-full max-h-[400px] rounded-2xl block"
                        />
                        <p className="text-center mt-2 text-xs text-slate-400 font-bold">
                            Taabo meel kasta si aad u xirto
                        </p>
                    </div>
                </div>
            )}

            {/* TOP BAR */}
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-wide uppercase">
                        Attendance Control Panel
                    </h1>
                    <p className="text-slate-400 font-semibold text-sm">
                        Nidaamka Xaadirinta ee Dugsiga Al-Halim
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => {
                            fetchClasses();
                            loadAttendanceWorkspace();
                        }}
                        className="p-3 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-2xl border border-blue-200 transition cursor-pointer"
                        title="Dib u cusboonaysii"
                    >
                        <RefreshCw size={18} />
                    </button>
                    <button
                        type="button"
                        onClick={() => setIsHistoryMode((prev) => !prev)}
                        className={`px-5 py-3 font-bold rounded-2xl text-sm border transition shadow-sm cursor-pointer ${
                            isHistoryMode
                                ? 'bg-slate-800 text-white border-slate-800'
                                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                    >
                        {isHistoryMode ? 'Exit History Mode' : 'History Mode'}
                    </button>
                </div>
            </div>

            {/* TOGGLE TAB */}
            <div className="max-w-2xl mx-auto flex p-1.5 bg-slate-200/70 rounded-3xl shadow-inner gap-2">
                <button
                    type="button"
                    onClick={() => {
                        setAttendanceType('student');
                        setIsHistoryMode(false);
                    }}
                    className={`flex-1 py-3.5 rounded-2xl font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer ${
                        attendanceType === 'student'
                            ? 'bg-blue-600 text-white shadow-md'
                            : 'text-slate-500 hover:text-slate-800'
                    }`}
                >
                    <Users size={16} /> Student Attendance
                </button>
                <button
                    type="button"
                    onClick={() => {
                        setAttendanceType('teacher');
                        setIsHistoryMode(false);
                    }}
                    className={`flex-1 py-3.5 rounded-2xl font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer ${
                        attendanceType === 'teacher'
                            ? 'bg-blue-600 text-white shadow-md'
                            : 'text-slate-500 hover:text-slate-800'
                    }`}
                >
                    <User size={16} /> Teacher Attendance
                </button>
            </div>

            {/* FILTER CONTROLS BAR */}
            <div className="max-w-7xl mx-auto p-6 bg-white rounded-3xl shadow-md border border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="space-y-2">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-1.5">
                        <Calendar size={12} /> Taariikhda (Date)
                    </label>
                    <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-700 text-sm outline-none"
                    />
                </div>

                <div className="space-y-2">
                    {attendanceType === 'student' ? (
                        <>
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">
                                Dooro Fasalka (Class)
                            </label>
                            <select
                                value={selectedClassId}
                                onChange={handleClassChange}
                                className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-700 text-sm outline-none"
                            >
                                <option value="">-- Dooro Class --</option>
                                {classes.map((c) => (
                                    <option key={c.id || c._id} value={c.id || c._id}>
                                        {c.className} {c.section ? `- ${c.section}` : ''} {c.shift ? `(${c.shift})` : ''}
                                    </option>
                                ))}
                            </select>
                        </>
                    ) : (
                        <>
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">
                                Dooro Shift-ga Macallimiinta
                            </label>
                            <select
                                value={selectedShift}
                                onChange={(e) => setSelectedShift(e.target.value)}
                                className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-700 text-sm outline-none"
                            >
                                <option value="Morning">Morning (Subax)</option>
                                <option value="Noon">Noon (Duhur)</option>
                                <option value="Afternoon">Afternoon (Galab)</option>
                                <option value="Evening">Evening (Habeen)</option>
                            </select>
                        </>
                    )}
                </div>

                <div className="space-y-2">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-1.5">
                        <Search size={12} /> Ku Raadi Magac ama ID
                    </label>
                    <input
                        type="text"
                        placeholder="Raadi magac ama ID..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-700 text-sm outline-none"
                    />
                </div>
            </div>

            {/* MAIN TABLE */}
            <div className="max-w-7xl mx-auto bg-white rounded-3xl shadow-md border border-slate-200/60 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-800 border-b border-slate-700 text-slate-200 uppercase text-[11px] font-black tracking-wider">
                            <tr>
                                <th className="p-4 pl-6 w-[80px]">Sawirka</th>
                                <th className="p-4">Full Name</th>
                                <th className="p-4">Monthly Avg</th>
                                <th className="p-4">Status</th>
                                <th className="p-4 text-center">Mark Attendance</th>
                                <th className="p-4">Sababta Maqnaanshaha</th>
                                <th className="p-4 pr-6 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-semibold text-slate-700 text-sm">
                            {loading ? (
                                <tr>
                                    <td colSpan="7" className="p-8 text-center font-bold text-slate-400">
                                        Waqti yar sug...
                                    </td>
                                </tr>
                            ) : filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="p-8 text-center font-bold text-slate-400">
                                        {attendanceType === 'student'
                                            ? 'Fasalka aad dooratay wax arday ah oo laga helay ma jiraan!'
                                            : 'Ma jiraan macallimiin laga helay shift-gan hadda.'}
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map((user, idx) => {
                                    const userId = getUserId(user);
                                    const isEditing = editingUserId === userId;
                                    const activeStatus = isEditing
                                        ? editForm.status
                                        : attendanceRecord[userId] || 'Present';
                                    const activeReason = isEditing
                                        ? editForm.reason
                                        : absenceReasons[userId] || '';
                                    const stats = calculateStats(user);
                                    const imageUrl = user.image || user.profileImage || user.photo || null;
                                    const firstInitial = user.firstName
                                        ? user.firstName.charAt(0).toUpperCase()
                                        : '?';

                                    return (
                                        <tr
                                            key={userId || idx}
                                            className={`hover:bg-slate-50/70 transition ${
                                                isHistoryMode ? 'bg-slate-50' : 'bg-white'
                                            }`}
                                        >
                                            {/* SAWIRKA */}
                                            <td className="p-4 pl-6">
                                                {imageUrl ? (
                                                    <img
                                                        src={imageUrl}
                                                        alt="Profile"
                                                        className="w-11 h-11 rounded-full object-cover border-2 border-slate-200 cursor-pointer hover:scale-105 transition"
                                                        onClick={() => setPreviewImage(imageUrl)}
                                                        onError={(e) => {
                                                            e.target.style.display = 'none';
                                                        }}
                                                    />
                                                ) : (
                                                    <div className="w-11 h-11 rounded-full bg-blue-600 text-white flex items-center justify-center font-black text-sm border-2 border-slate-200">
                                                        {firstInitial}
                                                    </div>
                                                )}
                                            </td>

                                            {/* FULL NAME */}
                                            <td className="p-4">
                                                <div className="font-bold text-slate-800">
                                                    {`${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Magac la’aan'}
                                                </div>
                                                <div className="text-[11px] text-slate-400 font-semibold">{userId}</div>
                                            </td>

                                            {/* AVERAGE */}
                                            <td className="p-4 text-xs font-bold">
                                                <span
                                                    className={
                                                        stats.presentRate < 70
                                                            ? 'text-rose-600'
                                                            : 'text-emerald-600'
                                                    }
                                                >
                                                    Avg: {stats.presentRate}%
                                                </span>
                                            </td>

                                            {/* STATUS BADGE */}
                                            <td className="p-4">
                                                {activeStatus === 'Present' && (
                                                    <span className="px-2.5 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-bold uppercase tracking-wider border border-emerald-100">
                                                        Present
                                                    </span>
                                                )}
                                                {activeStatus === 'Absent' && (
                                                    <span className="px-2.5 py-1 bg-rose-50 text-rose-600 rounded-lg text-[10px] font-bold uppercase tracking-wider border border-rose-100">
                                                        Absent
                                                    </span>
                                                )}
                                                {activeStatus === 'Late' && (
                                                    <span className="px-2.5 py-1 bg-amber-50 text-amber-600 rounded-lg text-[10px] font-bold uppercase tracking-wider border border-amber-100">
                                                        Late
                                                    </span>
                                                )}
                                            </td>

                                            {/* MARK ATTENDANCE */}
                                            <td className="p-4">
                                                <div className="flex items-center justify-center gap-1.5">
                                                    {['Present', 'Absent', 'Late'].map((st) => {
                                                        const selected = activeStatus === st;
                                                        const activeStyle =
                                                            st === 'Present'
                                                                ? 'bg-emerald-500 text-white font-bold'
                                                                : st === 'Absent'
                                                                    ? 'bg-rose-500 text-white font-bold'
                                                                    : 'bg-amber-500 text-white font-bold';

                                                        return (
                                                            <button
                                                                key={st}
                                                                type="button"
                                                                disabled={isHistoryMode && !isEditing}
                                                                onClick={() => {
                                                                    if (isEditing) {
                                                                        setEditForm((prev) => ({
                                                                            ...prev,
                                                                            status: st
                                                                        }));
                                                                    } else {
                                                                        handleStatusChange(userId, st);
                                                                    }
                                                                }}
                                                                className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                                                    selected
                                                                        ? activeStyle
                                                                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                                                } ${
                                                                    isHistoryMode && !isEditing
                                                                        ? 'opacity-60 cursor-not-allowed'
                                                                        : ''
                                                                }`}
                                                            >
                                                                {st}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </td>

                                            {/* REASON */}
                                            <td className="p-4">
                                                {activeStatus === 'Absent' ? (
                                                    <input
                                                        type="text"
                                                        disabled={isHistoryMode && !isEditing}
                                                        placeholder="Sababta maqnaanshaha..."
                                                        value={activeReason}
                                                        onChange={(e) => {
                                                            if (isEditing) {
                                                                setEditForm((prev) => ({
                                                                    ...prev,
                                                                    reason: e.target.value
                                                                }));
                                                            } else {
                                                                handleReasonChange(userId, e.target.value);
                                                            }
                                                        }}
                                                        className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none disabled:opacity-60"
                                                    />
                                                ) : (
                                                    <span className="text-xs text-slate-300">—</span>
                                                )}
                                            </td>

                                            {/* ACTIONS */}
                                            <td className="p-4 pr-6">
                                                <div className="flex items-center justify-center gap-1.5">
                                                    {isEditing ? (
                                                        <>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleSaveUpdate(userId)}
                                                                className="p-2 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-xl transition cursor-pointer"
                                                                title="Kaydi isbeddelka"
                                                            >
                                                                <Save size={15} />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => setEditingUserId(null)}
                                                                className="p-2 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-xl transition cursor-pointer"
                                                                title="Jooji"
                                                            >
                                                                <X size={15} />
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <>
                                                            {isHistoryMode && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleStartEdit(user)}
                                                                    className="p-2 bg-amber-50 text-amber-600 hover:bg-amber-100 rounded-xl transition cursor-pointer"
                                                                    title="Wax ka beddel xaadirinta"
                                                                >
                                                                    <Edit size={15} />
                                                                </button>
                                                            )}
                                                            <button
                                                                type="button"
                                                                onClick={() => handlePrintReport(user)}
                                                                className="p-2 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-xl transition cursor-pointer"
                                                                title="Daabac warbixinta"
                                                            >
                                                                <Printer size={15} />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleDeleteUser(userId)}
                                                                className="p-2 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-xl transition cursor-pointer"
                                                                title="Tirtir"
                                                            >
                                                                <Trash2 size={15} />
                                                            </button>
                                                        </>
                                                    )}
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

            {/* FLOATING SAVE BAR */}
            {/* FLOATING SAVE BAR — LEEXSAN MIDIG SI UUSAN U DABOOLIN ARDAYGA UGU DAMBEEYA */}
            {!isHistoryMode && usersList.length > 0 && (
                <div className="fixed bottom-6 right-6 z-40 bg-slate-900/95 backdrop-blur text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-4 border border-slate-700">
                    <div className="text-xs font-bold text-slate-300 leading-tight">
                        <div>Taariikhda: <strong className="text-white">{date}</strong></div>
                        <div className="text-[11px] text-slate-400">{usersList.length} Qof ayaa diyaar ah</div>
                    </div>
                    <button
                        type="button"
                        disabled={loading}
                        onClick={handleSaveAttendance}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer disabled:opacity-50"
                    >
                        {loading ? 'Kaydinayaa...' : 'Save Attendance'}
                    </button>
                </div>
            )}
        </div>
    );
};

export default FlawlessAttendanceSystem;