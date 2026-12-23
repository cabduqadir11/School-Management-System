import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import {
    Search,
    Edit,
    Trash2,
    GraduationCap,
    Image,
    Plus,
    ArrowLeft,
    Lock,
    AlertTriangle,
    LayoutDashboard,
    X,
    Loader2
} from 'lucide-react';

const API_BASE = 'http://localhost:5000';

const initialForm = {
    teacherID: '',
    firstName: '',
    middleName: '',
    lastName: '',
    email: '',
    password: '',
    subject: '',
    phone: '',
    gender: 'Male',
    address: '',
    qualification: 'Bachelor',
    joiningDate: '',
    salary: '',
    shift: 'Morning',
    status: 'Active',
    image: null
};

const Teachers = ({ initialView = 'list' }) => {
    const [teachers, setTeachers] = useState([]);
    const [view, setView] = useState(initialView); // 'list' | 'form'
    const [editingId, setEditingId] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState(initialForm);

    // State-ka modal-ka tirtirista
    const [teacherToDelete, setTeacherToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const navigate = useNavigate();
    const { id: routeId } = useParams();
    const location = useLocation();

    const getAuthConfig = () => {
        const token = localStorage.getItem('token');
        return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
    };

    const getFullName = (t) =>
        [t?.firstName, t?.middleName, t?.lastName].filter(Boolean).join(' ').trim() || 'Macallin';

    const populateFormFromTeacher = useCallback((teacher) => {
        const tid = teacher.teacherID || teacher.id || '';
        setEditingId(tid);
        setFormData({
            teacherID: tid,
            firstName: teacher.firstName || '',
            middleName: teacher.middleName || '',
            lastName: teacher.lastName || '',
            email: teacher.email || '',
            password: '',
            subject: teacher.subject || '',
            phone: teacher.phone || '',
            gender: teacher.gender || 'Male',
            address: teacher.address || '',
            qualification: teacher.qualification || 'Bachelor',
            joiningDate: teacher.joiningDate ? String(teacher.joiningDate).split('T')[0] : '',
            salary: teacher.salary ?? '',
            shift: teacher.shift || 'Morning',
            status: teacher.status || 'Active',
            image: teacher.image || teacher.profileImage || null
        });
        setView('form');
    }, []);

    const fetchTeachers = useCallback(async () => {
        try {
            const res = await axios.get(`${API_BASE}/api/teachers`, getAuthConfig());
            const list = Array.isArray(res.data)
                ? res.data
                : res.data?.data || res.data?.teachers || [];
            setTeachers(list);
            return list;
        } catch (err) {
            console.error(err);
            if (err.response?.status === 401) {
                localStorage.removeItem('token');
                navigate('/');
            }
            return [];
        }
    }, [navigate]);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/');
            return;
        }

        const init = async () => {
            const list = await fetchTeachers();

            if (routeId) {
                const stateTeacher = location.state?.teacher;
                if (stateTeacher) {
                    populateFormFromTeacher(stateTeacher);
                    return;
                }

                const found = list.find(
                    (t) => String(t.teacherID || t.id) === String(routeId)
                );
                if (found) {
                    populateFormFromTeacher(found);
                } else {
                    try {
                        const res = await axios.get(
                            `${API_BASE}/api/teachers/${routeId}`,
                            getAuthConfig()
                        );
                        const single = res.data?.data || res.data;
                        if (single) populateFormFromTeacher(single);
                    } catch (e) {
                        setView('form');
                    }
                }
            } else {
                setEditingId(null);
                setFormData(initialForm);
                setView(initialView);
            }
        };

        init();
    }, [navigate, routeId, location.state, initialView, fetchTeachers, populateFormFromTeacher]);

    const formatSalary = (amount) => {
        const num = parseFloat(amount);
        if (isNaN(num)) return '$0.00';
        return `$${num.toFixed(2)}`;
    };

    const getImageUrl = (imgPath) => {
        if (!imgPath) return null;
        if (imgPath.startsWith('http')) return imgPath;
        const normalized = imgPath.startsWith('/') ? imgPath : `/${imgPath}`;
        return `${API_BASE}${normalized}`;
    };

    const filteredTeachers = teachers.filter((t) => {
        const fullName = `${t.firstName || ''} ${t.middleName || ''} ${t.lastName || ''}`.toLowerCase();
        const q = searchTerm.toLowerCase().trim();
        if (!q) return true;
        return (
            fullName.includes(q) ||
            (t.teacherID && String(t.teacherID).toLowerCase().includes(q)) ||
            (t.email && t.email.toLowerCase().includes(q)) ||
            (t.subject && t.subject.toLowerCase().includes(q))
        );
    });

    const openCreateForm = () => {
        setEditingId(null);
        setFormData(initialForm);
        setView('form');
        if (location.pathname !== '/teachers/add') {
            navigate('/teachers/add');
        }
    };

    const handleEdit = (teacher) => {
        const tid = teacher.teacherID || teacher.id;
        populateFormFromTeacher(teacher);
        navigate(`/teachers/edit/${tid}`, { state: { teacher } });
    };

    const backToList = () => {
        setFormData(initialForm);
        setEditingId(null);
        setView('list');
        if (location.pathname !== '/teachers') {
            navigate('/teachers');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const data = new FormData();

        Object.keys(formData).forEach((key) => {
            if (key === 'image') {
                if (formData.image && typeof formData.image !== 'string') {
                    data.append('image', formData.image);
                }
            } else if (key === 'password') {
                if (formData.password && formData.password.trim() !== '') {
                    data.append('password', formData.password.trim());
                } else if (!editingId) {
                    data.append('password', '123456');
                }
            } else {
                data.append(key, formData[key]);
            }
        });

        try {
            if (editingId) {
                await axios.put(
                    `${API_BASE}/api/teachers/${editingId}`,
                    data,
                    getAuthConfig()
                );
            } else {
                await axios.post(
                    `${API_BASE}/api/teachers`,
                    data,
                    getAuthConfig()
                );
            }
            await fetchTeachers();
            backToList();
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || 'Cilad baa dhacday marka la keydinayey!');
        }
    };

    const openDeleteModal = (teacher) => {
        setTeacherToDelete(teacher);
    };

    const closeDeleteModal = () => {
        if (deleting) return;
        setTeacherToDelete(null);
    };

    const confirmDeleteTeacher = async () => {
        if (!teacherToDelete) return;
        const id = teacherToDelete.teacherID || teacherToDelete.id;
        setDeleting(true);
        try {
            await axios.delete(`${API_BASE}/api/teachers/${id}`, getAuthConfig());
            await fetchTeachers();
            setTeacherToDelete(null);
        } catch (err) {
            alert(err.response?.data?.message || 'Waa lala rabi waayey in la tirtiro!');
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="p-6 sm:p-8 bg-slate-50 min-h-screen relative">
            {/* HEADER */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => navigate('/dashboard')}
                        className="flex items-center gap-2 bg-white text-slate-700 border border-slate-200 px-4 py-2.5 rounded-xl font-bold hover:bg-slate-100 transition shadow-sm cursor-pointer"
                        title="Ku noqo Dashboard-ka weyn"
                    >
                        <LayoutDashboard size={17} className="text-blue-600" />
                        <span>Dashboard</span>
                    </button>

                    <GraduationCap size={32} className="text-green-600" />
                    <h2 className="text-2xl font-bold text-slate-800">
                        {view === 'list'
                            ? 'Maamulka Macallimiinta'
                            : editingId
                                ? 'Cusboonaysii Macallinka'
                                : 'Diiwaangeli Macallin Cusub'}
                    </h2>
                </div>

                {view === 'list' ? (
                    <button
                        type="button"
                        onClick={openCreateForm}
                        className="flex items-center gap-2 bg-green-600 text-white px-5 py-3 rounded-xl font-bold hover:bg-green-700 transition shadow-sm cursor-pointer"
                    >
                        <Plus size={18} />
                        Ku Dar Macallin
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={backToList}
                        className="flex items-center gap-2 bg-slate-200 text-slate-700 px-5 py-3 rounded-xl font-bold hover:bg-slate-300 transition cursor-pointer"
                    >
                        <ArrowLeft size={18} />
                        Ku Noqo Liiska
                    </button>
                )}
            </div>

            {/* FORM VIEW */}
            {view === 'form' && (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mb-8">
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        <input
                            className="p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                            type="text"
                            placeholder="Teacher ID (Tusaale: 20250004)"
                            value={formData.teacherID}
                            onChange={(e) => setFormData({ ...formData, teacherID: e.target.value })}
                            required
                            disabled={!!editingId}
                        />
                        <input
                            className="p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                            type="text"
                            placeholder="First Name"
                            value={formData.firstName}
                            onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                            required
                        />
                        <input
                            className="p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                            type="text"
                            placeholder="Middle Name"
                            value={formData.middleName}
                            onChange={(e) => setFormData({ ...formData, middleName: e.target.value })}
                        />
                        <input
                            className="p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                            type="text"
                            placeholder="Last Name"
                            value={formData.lastName}
                            onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                            required
                        />
                        <input
                            className="p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                            type="email"
                            placeholder="Email (Gmail login)"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            required
                        />

                        <div className="relative">
                            <input
                                className="w-full p-3 pr-10 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                                type="password"
                                placeholder={editingId ? 'Password cusub (ka tag haddii aan la beddelayn)' : 'Password (default: 123456)'}
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                required={!editingId}
                            />
                            <Lock size={16} className="text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                        </div>

                        <input
                            className="p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                            type="text"
                            placeholder="Maaddada (Tusaale: English)"
                            value={formData.subject}
                            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                            required
                        />
                        <input
                            className="p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                            type="text"
                            placeholder="Teleefonka"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            required
                        />
                        <input
                            className="p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                            type="text"
                            placeholder="Address-ka"
                            value={formData.address}
                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                            required
                        />
                        <input
                            className="p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                            type="number"
                            step="0.01"
                            placeholder="Mushaharka ($)"
                            value={formData.salary}
                            onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                            required
                        />
                        <input
                            className="p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                            type="date"
                            value={formData.joiningDate}
                            onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                            required
                        />

                        <select
                            className="p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                            value={formData.gender}
                            onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                        >
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                        </select>

                        <select
                            className="p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                            value={formData.qualification}
                            onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                        >
                            <option value="Diploma">Diploma</option>
                            <option value="Bachelor">Bachelor</option>
                            <option value="Master">Master</option>
                            <option value="PhD">PhD</option>
                        </select>

                        <select
                            className="p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                            value={formData.shift}
                            onChange={(e) => setFormData({ ...formData, shift: e.target.value })}
                        >
                            <option value="Morning">Morning</option>
                            <option value="Afternoon">Afternoon</option>
                            <option value="Evening">Evening</option>
                        </select>

                        <select
                            className="p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                            value={formData.status}
                            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        >
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>

                        <div className="p-2 border border-dashed border-slate-300 rounded-xl flex flex-col gap-2 bg-slate-50 md:col-span-2">
                            <div className="flex items-center gap-2">
                                <Image size={20} className="text-slate-400" />
                                <input
                                    type="file"
                                    accept="image/*"
                                    className="text-xs text-slate-500 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100 w-full"
                                    onChange={(e) => setFormData({ ...formData, image: e.target.files[0] })}
                                />
                            </div>

                            {formData.image && (
                                <div className="mt-1 flex items-center gap-2 bg-white p-2 rounded-lg border border-slate-100">
                                    <img
                                        src={typeof formData.image === 'string' ? getImageUrl(formData.image) : URL.createObjectURL(formData.image)}
                                        alt="Preview"
                                        className="w-10 h-10 rounded-full object-cover border border-green-500"
                                    />
                                    <span className="text-[10px] text-green-600 font-medium">Sawirka waa ku diyaar sxb!</span>
                                </div>
                            )}
                        </div>

                        <div className="flex gap-2 lg:col-span-4 justify-end mt-2">
                            <button
                                type="submit"
                                className="bg-green-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-green-700 transition shadow-sm cursor-pointer"
                            >
                                {editingId ? 'Cusboonaysii Macallinka' : 'Diiwaangeli Macallin'}
                            </button>
                            <button
                                type="button"
                                onClick={backToList}
                                className="bg-slate-200 text-slate-700 px-6 py-3 rounded-xl hover:bg-slate-300 transition cursor-pointer"
                            >
                                Jooji
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* LIST VIEW */}
            {view === 'list' && (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                    <div className="p-4 border-b border-slate-100 flex items-center gap-3">
                        <Search size={20} className="text-slate-400" />
                        <input
                            type="text"
                            placeholder="Raadi macallin (Magac, ID, ama Maaddo)..."
                            className="bg-transparent outline-none w-full text-slate-700 text-sm"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-slate-100 text-slate-400 uppercase text-[11px] font-bold tracking-wider">
                                    <th className="py-4 px-5">Sawirka</th>
                                    <th className="py-4 px-4">ID</th>
                                    <th className="py-4 px-4">Magaca Gacanta</th>
                                    <th className="py-4 px-4">Email</th>
                                    <th className="py-4 px-4">Maaddada</th>
                                    <th className="py-4 px-4">Teleefonka</th>
                                    <th className="py-4 px-4">Mushaharka</th>
                                    <th className="py-4 px-4">Shift</th>
                                    <th className="py-4 px-4">Status</th>
                                    <th className="py-4 px-5 text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-sm">
                                {filteredTeachers.map((t) => {
                                    const imgUrl = getImageUrl(t.image || t.profileImage);
                                    const fullName = getFullName(t);
                                    const isActive = (t.status || 'Active').toLowerCase() === 'active';

                                    return (
                                        <tr key={t.teacherID || t.id} className="hover:bg-slate-50/70 transition">
                                            <td className="py-4 px-5">
                                                {imgUrl ? (
                                                    <img
                                                        src={imgUrl}
                                                        alt={fullName}
                                                        className="w-11 h-11 rounded-full object-cover border border-slate-200"
                                                    />
                                                ) : (
                                                    <div className="w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 text-[11px] font-semibold">
                                                        No Img
                                                    </div>
                                                )}
                                            </td>
                                            <td className="py-4 px-4 font-bold text-green-600">{t.teacherID}</td>
                                            <td className="py-4 px-4">
                                                <div className="font-semibold text-slate-800 leading-snug">{fullName}</div>
                                                <div className="text-xs text-slate-400 mt-0.5">{t.gender || 'Male'}</div>
                                            </td>
                                            <td className="py-4 px-4 text-slate-500">{t.email}</td>
                                            <td className="py-4 px-4">
                                                <span className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-semibold">
                                                    {t.subject}
                                                </span>
                                            </td>
                                            <td className="py-4 px-4 text-slate-600 tabular-nums">{t.phone}</td>
                                            <td className="py-4 px-4 font-bold text-slate-800 tabular-nums">
                                                {formatSalary(t.salary)}
                                            </td>
                                            <td className="py-4 px-4 text-slate-500">{t.shift || 'Morning'}</td>
                                            <td className="py-4 px-4">
                                                <span
                                                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                                        isActive
                                                            ? 'bg-emerald-50 text-emerald-600'
                                                            : 'bg-rose-50 text-rose-600'
                                                    }`}
                                                >
                                                    {t.status || 'Active'}
                                                </span>
                                            </td>
                                            <td className="py-4 px-5">
                                                <div className="flex items-center justify-center gap-3">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleEdit(t)}
                                                        className="p-1.5 text-amber-500 hover:bg-amber-50 rounded-lg transition cursor-pointer"
                                                        title="Wax ka beddel"
                                                    >
                                                        <Edit size={17} />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => openDeleteModal(t)}
                                                        className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                                                        title="Tirtir"
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}

                                {filteredTeachers.length === 0 && (
                                    <tr>
                                        <td colSpan="10" className="py-8 text-center text-slate-400 text-sm">
                                            Macallin lama helin.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* TABLE YAR OO XAQIJIN AH (MAAMULE) */}
            {teacherToDelete && (
                <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-100 overflow-hidden">
                        <div className="px-5 py-4 bg-rose-50 border-b border-rose-100 flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                                <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
                                    <AlertTriangle size={19} />
                                </div>
                                <div>
                                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-rose-600">
                                        Maamule
                                    </p>
                                    <h3 className="text-base font-bold text-slate-800 leading-tight">
                                        Xaqiijinta Tirtirista
                                    </h3>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={closeDeleteModal}
                                disabled={deleting}
                                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-white rounded-lg transition cursor-pointer disabled:opacity-50"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="p-5">
                            <p className="text-sm text-slate-600 mb-4">
                                Ma hubtaa inaad tirtirayso macallinkan? Xogtan dib looma soo celin karo.
                            </p>

                            <table className="w-full text-sm border border-slate-200 rounded-xl overflow-hidden mb-5">
                                <tbody className="divide-y divide-slate-100">
                                    <tr className="bg-slate-50/70">
                                        <th className="py-2.5 px-3.5 text-left font-semibold text-slate-500 w-32">
                                            Magaca
                                        </th>
                                        <td className="py-2.5 px-3.5 font-bold text-slate-800">
                                            {getFullName(teacherToDelete)}
                                        </td>
                                    </tr>
                                    <tr>
                                        <th className="py-2.5 px-3.5 text-left font-semibold text-slate-500">
                                            ID
                                        </th>
                                        <td className="py-2.5 px-3.5 font-semibold text-green-600">
                                            {teacherToDelete.teacherID || teacherToDelete.id}
                                        </td>
                                    </tr>
                                    <tr className="bg-slate-50/70">
                                        <th className="py-2.5 px-3.5 text-left font-semibold text-slate-500">
                                            Maaddada
                                        </th>
                                        <td className="py-2.5 px-3.5 text-slate-700">
                                            {teacherToDelete.subject || '—'}
                                        </td>
                                    </tr>
                                </tbody>
                            </table>

                            <div className="flex items-center justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={closeDeleteModal}
                                    disabled={deleting}
                                    className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold text-sm hover:bg-slate-200 transition cursor-pointer disabled:opacity-50"
                                >
                                    Maya
                                </button>
                                <button
                                    type="button"
                                    onClick={confirmDeleteTeacher}
                                    disabled={deleting}
                                    className="px-5 py-2.5 rounded-xl bg-rose-600 text-white font-bold text-sm hover:bg-rose-700 transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
                                >
                                    {deleting && <Loader2 size={16} className="animate-spin" />}
                                    <span>Haa, Tirtir</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Teachers;