import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
    GraduationCap,
    BookOpen,
    ClipboardCheck,
    FileSpreadsheet,
    CalendarDays,
    LogOut,
    User,
    Mail,
    Phone,
    Clock,
    Award,
    BadgeCheck,
    Users,
    ArrowRight
} from 'lucide-react';

const API_BASE = import.meta.env?.VITE_API_URL || 'http://localhost:5000';

const TeacherDashboard = () => {
    const navigate = useNavigate();
    const [teacher, setTeacher] = useState(null);
    const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'profile'
    const [assignedClasses, setAssignedClasses] = useState([]);
    const [loadingClasses, setLoadingClasses] = useState(true);
    const [authorized, setAuthorized] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');

        if (!token || !storedUser) {
            setAuthorized(false);
            navigate('/login', { replace: true });
            return;
        }

        let parsedUser = null;
        try {
            parsedUser = JSON.parse(storedUser);
        } catch {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            setAuthorized(false);
            navigate('/login', { replace: true });
            return;
        }

        const role = String(parsedUser?.role || '').toLowerCase();

        if (role !== 'teacher') {
            setAuthorized(false);
            navigate('/dashboard', { replace: true });
            return;
        }

        setTeacher(parsedUser);
        setAuthorized(true);

        const controller = new AbortController();

        const fetchAssignedClasses = async () => {
            setLoadingClasses(true);
            const headers = { Authorization: `Bearer ${token}` };
            try {
                const res = await axios.get(`${API_BASE}/api/attendance/my-classes`, {
                    headers,
                    signal: controller.signal
                });
                const list = res.data?.data || res.data || [];
                setAssignedClasses(Array.isArray(list) ? list : []);
            } catch (err) {
                if (axios.isCancel(err)) return;
                try {
                    const fallbackRes = await axios.get(`${API_BASE}/api/classes/my-classes`, {
                        headers,
                        signal: controller.signal
                    });
                    const fallbackList = fallbackRes.data?.data || fallbackRes.data || [];
                    setAssignedClasses(Array.isArray(fallbackList) ? fallbackList : []);
                } catch (fallbackErr) {
                    if (axios.isCancel(fallbackErr)) return;
                    setAssignedClasses([]);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoadingClasses(false);
                }
            }
        };

        fetchAssignedClasses();

        return () => controller.abort();
    }, [navigate]);

    // Ka hortagga bog cad marka browser Back la isticmaalo ka dib logout ama tab-switch
    useEffect(() => {
        const handlePopState = () => {
            const token = localStorage.getItem('token');
            const storedUser = localStorage.getItem('user');
            if (!token || !storedUser) {
                navigate('/login', { replace: true });
            }
        };
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('role');
        localStorage.removeItem('teacherToken');
        sessionStorage.clear();
        navigate('/login', { replace: true });
    };

    const resolveAvatarUrl = (img) => {
        if (!img) return '';
        if (img.startsWith('http')) return img;
        const cleanPath = img.startsWith('/') ? img : `/${img}`;
        return `${API_BASE}${cleanPath}`;
    };

    if (!authorized) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
                <p className="text-sm text-slate-500">Waa la hubinayaa koontada...</p>
            </div>
        );
    }

    const cards = [
        {
            title: 'Dhibcaha (Marks)',
            desc: 'Gali oo cusboonaysii natiijooyinka imtixaanka',
            icon: <FileSpreadsheet size={24} />,
            color: 'bg-blue-50 text-blue-600',
            path: '/marks'
        },
        {
            title: 'Hawlo (Assignments)',
            desc: 'Dir oo maamul shaqooyinka ardayda',
            icon: <BookOpen size={24} />,
            color: 'bg-amber-50 text-amber-600',
            path: '/assignments'
        },
        {
            title: 'Jadwalka (Events)',
            desc: 'Eeg dhacdooyinka iyo jadwalka dugsiga',
            icon: <CalendarDays size={24} />,
            color: 'bg-purple-50 text-purple-600',
            path: '/events'
        }
    ];

    const avatarSrc = resolveAvatarUrl(teacher?.profileImage || teacher?.photo || teacher?.image);

    return (
        <div className="min-h-screen bg-slate-50 p-6 sm:p-8">
            {/* Header */}
            <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mb-6">
                <div className="flex items-center gap-4">
                    {avatarSrc ? (
                        <img
                            src={avatarSrc}
                            alt="Teacher Profile"
                            className="w-14 h-14 rounded-2xl object-cover border border-slate-200"
                        />
                    ) : (
                        <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                            <GraduationCap size={28} />
                        </div>
                    )}
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-xl font-bold text-slate-800">
                                Ku soo dhawoow, {teacher?.firstName || 'Macallin'} {teacher?.lastName || ''}
                            </h1>
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full">
                                <BadgeCheck size={13} />
                                Active
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Teacher Portal • ID: {teacher?.teacherID || teacher?.id || '—'}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setActiveTab('overview')}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                            activeTab === 'overview'
                                ? 'bg-slate-900 text-white'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                    >
                        Guudmar
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('profile')}
                        className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                            activeTab === 'profile'
                                ? 'bg-slate-900 text-white'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                    >
                        <User size={14} />
                        Profile-ka
                    </button>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="flex items-center gap-2 bg-rose-50 text-rose-600 px-4 py-2 rounded-xl text-sm font-bold hover:bg-rose-100 transition cursor-pointer"
                    >
                        <LogOut size={16} />
                        Ka Bax
                    </button>
                </div>
            </div>

            {activeTab === 'overview' ? (
                <div className="max-w-5xl mx-auto space-y-6">
                    {/* Fasallada loo assign-gareeyay macallinka (Xaadirinta) */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                        <div className="flex items-center justify-between gap-2 mb-4">
                            <div className="flex items-center gap-2.5">
                                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                                    <ClipboardCheck size={20} />
                                </div>
                                <div>
                                    <h2 className="text-base font-bold text-slate-800">
                                        Fasallada Xaadirinta ({assignedClasses.length})
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        Guji fasalka laguu assign-gareeyay si aad u aragto ardaydiisa oo keliya
                                    </p>
                                </div>
                            </div>
                        </div>

                        {loadingClasses ? (
                            <p className="text-sm text-slate-500 py-4">Waa la soo rarayaa fasallada...</p>
                        ) : assignedClasses.length === 0 ? (
                            <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-4 text-xs">
                                Wax fasal ah laguma assign-garayn. Profile-kaagu waa furan yahay, laakiin xaadirin
                                uma yeerin kartid ilaa Admin-ku uu fasal kuu xiro.
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {assignedClasses.map((cls) => {
                                    const cid = cls.id ?? cls.classId;
                                    const className = cls.name || cls.className || `Class ${cid}`;
                                    return (
                                        <button
                                            key={cid}
                                            type="button"
                                            onClick={() =>
                                                navigate(`/teacher/class/${cid}/attendance`, {
                                                    state: { className }
                                                })
                                            }
                                            className="text-left p-5 rounded-2xl border border-slate-200 hover:border-emerald-400 hover:shadow-md transition bg-slate-50/50 cursor-pointer group"
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                                                    <Users size={12} />
                                                    Assigned Class
                                                </span>
                                                <ArrowRight size={16} className="text-slate-400 group-hover:text-emerald-600 transition" />
                                            </div>
                                            <h3 className="text-lg font-bold text-slate-800 mt-3">{className}</h3>
                                            <p className="text-xs text-slate-500 mt-1">
                                                {cls.shift ? `Shift: ${cls.shift}` : 'Fur liiska ardayda fasalkan'}
                                            </p>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Cards-ka kale ee macallinka */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                        {cards.map((card) => (
                            <button
                                key={card.title}
                                type="button"
                                onClick={() => navigate(card.path)}
                                className="text-left bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:border-emerald-300 hover:shadow-md transition cursor-pointer"
                            >
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${card.color}`}>
                                    {card.icon}
                                </div>
                                <h3 className="font-bold text-slate-800 text-base">{card.title}</h3>
                                <p className="text-xs text-slate-500 mt-1">{card.desc}</p>
                            </button>
                        ))}
                    </div>

                    {/* Koobka xogta degdegga ah ee Profile-ka */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-wrap items-center justify-between gap-4">
                        <div className="space-y-1">
                            <h2 className="text-sm font-bold text-slate-800">Xogta Macallinka</h2>
                            <p className="text-xs text-slate-500">
                                {teacher?.email || 'Email lama hayo'} • Shift: {teacher?.shift || 'Lama xusin'}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setActiveTab('profile')}
                            className="text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-4 py-2 rounded-xl transition cursor-pointer"
                        >
                            Eeg Profile-ka Buuxa
                        </button>
                    </div>
                </div>
            ) : (
                <div className="max-w-5xl mx-auto bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-100">
                    <div className="flex flex-wrap items-center gap-5 pb-6 border-b border-slate-100">
                        {avatarSrc ? (
                            <img
                                src={avatarSrc}
                                alt="Teacher Avatar"
                                className="w-20 h-20 rounded-2xl object-cover border border-slate-200"
                            />
                        ) : (
                            <div className="w-20 h-20 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                                <GraduationCap size={36} />
                            </div>
                        )}
                        <div>
                            <h2 className="text-xl font-bold text-slate-800">
                                {teacher?.firstName || 'Macallin'} {teacher?.lastName || ''}
                            </h2>
                            <p className="text-sm text-slate-500">
                                Teacher ID: <span className="font-semibold text-slate-700">{teacher?.teacherID || teacher?.id || '—'}</span>
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 text-sm">
                        <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-50">
                            <Mail size={18} className="text-slate-500" />
                            <div>
                                <p className="text-[11px] text-slate-400">Email</p>
                                <p className="font-semibold text-slate-800">{teacher?.email || '—'}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-50">
                            <Phone size={18} className="text-slate-500" />
                            <div>
                                <p className="text-[11px] text-slate-400">Telefoon</p>
                                <p className="font-semibold text-slate-800">{teacher?.phone || '—'}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-50">
                            <Clock size={18} className="text-slate-500" />
                            <div>
                                <p className="text-[11px] text-slate-400">Shift</p>
                                <p className="font-semibold text-slate-800">{teacher?.shift || '—'}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-50">
                            <Award size={18} className="text-slate-500" />
                            <div>
                                <p className="text-[11px] text-slate-400">Qualification / Subject</p>
                                <p className="font-semibold text-slate-800">
                                    {teacher?.qualification || teacher?.subject || '—'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TeacherDashboard;