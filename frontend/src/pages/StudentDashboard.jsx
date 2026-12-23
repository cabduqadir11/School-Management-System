import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
    GraduationCap,
    LogOut,
    User,
    BookOpen,
    Calendar,
    Award,
    Phone,
    Mail,
    MapPin,
    CheckCircle2
} from 'lucide-react';

const StudentDashboard = () => {
    const [student, setStudent] = useState(null);
    const [dashboardData, setDashboardData] = useState({
        stats: {},
        subjects: [],
        attendance: [],
        results: []
    });
    const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'subjects' | 'attendance' | 'results'
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');

        if (!token || !savedUser) {
            navigate('/');
            return;
        }

        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

        let parsedUser = null;
        try {
            parsedUser = JSON.parse(savedUser);
            setStudent(parsedUser);
        } catch (err) {
            console.error("Cilad akhrinta xogta user-ka:", err);
        }

        const studentKey = parsedUser?.studentId || parsedUser?.studentID || parsedUser?.id;

        const loadDashboard = async () => {
            if (!studentKey) {
                setLoading(false);
                return;
            }

            try {
                const res = await axios.get(`http://localhost:5000/api/student-dashboard/${studentKey}`);
                if (res.data?.success) {
                    if (res.data.student) {
                        setStudent((prev) => ({ ...prev, ...res.data.student }));
                    }
                    setDashboardData({
                        stats: res.data.stats || {},
                        subjects: Array.isArray(res.data.subjects) ? res.data.subjects : [],
                        attendance: Array.isArray(res.data.attendance) ? res.data.attendance : [],
                        results: Array.isArray(res.data.results) ? res.data.results : []
                    });
                }
            } catch (err) {
                console.warn("Xogta dashboard-ka lama soo kicin karin, waxaa la isticmaalayaa xogta login-ka:", err.message);
            } finally {
                setLoading(false);
            }
        };

        loadDashboard();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/');
    };

    if (loading && !student) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-emerald-50/75 to-indigo-100/75 text-slate-600 font-medium">
                Fadlan sug, xogta ardayga ayaa la soo rarayaa...
            </div>
        );
    }

    const { stats, subjects, attendance, results } = dashboardData;

    const subjectNameById = {};
    subjects.forEach((s) => {
        if (s?.id !== undefined && s?.id !== null) {
            subjectNameById[String(s.id)] = s.subjectName || s.name || s.title || `Maaddo #${s.id}`;
        }
    });

    const fullName =
        student?.name ||
        [student?.firstName, student?.middleName, student?.lastName].filter(Boolean).join(' ') ||
        'Arday';

    const studentIdDisplay = student?.studentId || student?.studentID || student?.id || 'N/A';
    const classNameDisplay =
        student?.classInfo?.className ||
        student?.classInfo?.name ||
        student?.classId ||
        'Lama qorin';

    const presentCount =
        typeof stats?.presentCount === 'number'
            ? stats.presentCount
            : attendance.filter((a) => {
                  const st = String(a.status || a.state || '').toLowerCase();
                  return st === 'present' || st === 'jooga' || st === 'p';
              }).length;

    const totalAttendance =
        typeof stats?.attendanceCount === 'number' ? stats.attendanceCount : attendance.length;

    const attendancePercent =
        typeof stats?.attendancePercentage === 'number' && totalAttendance > 0
            ? stats.attendancePercentage
            : totalAttendance > 0
                ? Math.round((presentCount / totalAttendance) * 100)
                : null;

    const subjectsCount =
        typeof stats?.subjectsCount === 'number' ? stats.subjectsCount : subjects.length;

    const resultsCount =
        typeof stats?.resultsCount === 'number' ? stats.resultsCount : results.length;

    const getImageSrc = (img) => {
        if (!img) return null;
        if (img.startsWith('http')) return img;
        return `http://localhost:5000${img.startsWith('/') ? '' : '/'}${img}`;
    };

    const avatarUrl = getImageSrc(student?.photo || student?.image || student?.profileImage);

    return (
        <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-50 via-emerald-50/75 to-indigo-100/75 p-6 sm:p-8">
            <div className="pointer-events-none absolute -top-28 -left-28 w-80 h-80 rounded-full bg-emerald-300/25 blur-3xl"></div>
            <div className="pointer-events-none absolute top-1/3 -right-28 w-96 h-96 rounded-full bg-indigo-300/25 blur-3xl"></div>
            <div className="pointer-events-none absolute -bottom-32 left-1/3 w-96 h-96 rounded-full bg-amber-200/25 blur-3xl"></div>

            <div className="relative z-10 max-w-6xl mx-auto space-y-6">
                {/* TOP HEADER */}
                <div className="flex flex-wrap items-center justify-between gap-4 bg-white/90 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-white">
                    <div className="flex items-center gap-4">
                        {avatarUrl ? (
                            <img
                                src={avatarUrl}
                                alt={fullName}
                                className="w-16 h-16 rounded-2xl object-cover border-2 border-emerald-500/30 shadow-sm"
                            />
                        ) : (
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-600 to-indigo-600 text-white flex items-center justify-center shadow-sm">
                                <GraduationCap size={32} />
                            </div>
                        )}
                        <div>
                            <span className="inline-block px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 mb-1">
                                Student Portal
                            </span>
                            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-800">
                                Ku soo dhawoow, {fullName}! 👋
                            </h1>
                            <p className="text-sm text-slate-500">
                                ID: <span className="font-bold text-emerald-700">{studentIdDisplay}</span>
                                <span className="mx-2 text-slate-300">•</span>
                                Fasalka: <span className="font-semibold text-slate-700">{classNameDisplay}</span>
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="flex items-center gap-2 px-4 py-2.5 bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200/60 rounded-xl text-sm font-bold transition cursor-pointer"
                    >
                        <LogOut size={18} />
                        Ka Bax (Logout)
                    </button>
                </div>

                {/* SUMMARY CARDS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white/90 backdrop-blur-md p-5 rounded-2xl shadow-sm border border-white">
                        <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
                            <CheckCircle2 size={20} />
                        </div>
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Status-ka</p>
                        <p className="text-lg font-extrabold text-slate-800 mt-1">{student?.status || 'Active'}</p>
                        <p className="text-xs text-slate-500 mt-1">Shift: {student?.shift || 'Morning'}</p>
                    </div>

                    <div className="bg-white/90 backdrop-blur-md p-5 rounded-2xl shadow-sm border border-white">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                            <BookOpen size={20} />
                        </div>
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Maaddooyinka</p>
                        <p className="text-lg font-extrabold text-slate-800 mt-1">{subjectsCount} Maaddo</p>
                        <p className="text-xs text-slate-500 mt-1">Manhajka ardayga</p>
                    </div>

                    <div className="bg-white/90 backdrop-blur-md p-5 rounded-2xl shadow-sm border border-white">
                        <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
                            <Calendar size={20} />
                        </div>
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Xaadiriska</p>
                        <p className="text-lg font-extrabold text-slate-800 mt-1">
                            {attendancePercent !== null ? `${attendancePercent}%` : `${totalAttendance} Diiwaan`}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                            {totalAttendance > 0 ? `${presentCount} Present / ${totalAttendance} Maalmood` : 'Wali xaadirin lama qorin'}
                        </p>
                    </div>

                    <div className="bg-white/90 backdrop-blur-md p-5 rounded-2xl shadow-sm border border-white">
                        <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center mb-3">
                            <Award size={20} />
                        </div>
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Dhibcaha</p>
                        <p className="text-lg font-extrabold text-slate-800 mt-1">{resultsCount} Natiijo</p>
                        <p className="text-xs text-slate-500 mt-1">Imtixaannada & qiimaynta</p>
                    </div>
                </div>

                {/* NAVIGATION TABS */}
                <div className="flex flex-wrap gap-2 bg-white/80 backdrop-blur-md p-2 rounded-2xl border border-white shadow-sm">
                    {[
                        { id: 'overview', label: 'Xogta Ardayga', icon: User },
                        { id: 'subjects', label: 'Maaddooyinka', icon: BookOpen },
                        { id: 'attendance', label: 'Xaadiriska', icon: Calendar },
                        { id: 'results', label: 'Dhibcaha', icon: Award }
                    ].map((tab) => {
                        const Icon = tab.icon;
                        const active = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                                    active
                                        ? 'bg-gradient-to-r from-emerald-600 to-indigo-600 text-white shadow-sm'
                                        : 'text-slate-600 hover:bg-white'
                                }`}
                            >
                                <Icon size={16} />
                                {tab.label}
                            </button>
                        );
                    })}
                </div>

                {/* TAB CONTENT */}
                <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-white">
                    {activeTab === 'overview' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-700">
                            <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-100">
                                <span className="text-xs font-bold uppercase text-slate-400 block mb-1">Magaca Saddexan</span>
                                <span className="font-bold text-slate-800">{fullName}</span>
                            </div>
                            <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-100">
                                <span className="text-xs font-bold uppercase text-slate-400 block mb-1">Jinsiga</span>
                                <span className="font-bold text-slate-800">{student?.gender || 'N/A'}</span>
                            </div>
                            <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-100 flex items-center gap-2.5">
                                <Phone size={16} className="text-emerald-600" />
                                <span>Teleefonka: <strong>{student?.phone || 'N/A'}</strong></span>
                            </div>
                            <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-100 flex items-center gap-2.5">
                                <Mail size={16} className="text-indigo-600" />
                                <span>Email: <strong>{student?.email || 'N/A'}</strong></span>
                            </div>
                            <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-100 flex items-center gap-2.5 md:col-span-2">
                                <MapPin size={16} className="text-amber-600" />
                                <span>Ciwaanka / Address: <strong>{student?.address || 'N/A'}</strong></span>
                            </div>
                        </div>
                    )}

                    {activeTab === 'subjects' && (
                        <div>
                            <h3 className="text-base font-bold text-slate-800 mb-4">Maaddooyinka Dugsiga</h3>
                            {subjects.length > 0 ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                                    {subjects.map((sub, i) => (
                                        <div key={sub.id || i} className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-100">
                                            <p className="font-bold text-slate-800 text-sm">
                                                {sub.subjectName || sub.name || sub.title || `Maaddo #${i + 1}`}
                                            </p>
                                            {(sub.subjectCode || sub.code) && (
                                                <p className="text-xs text-slate-500 mt-0.5">
                                                    Code: {sub.subjectCode || sub.code}
                                                </p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-slate-400">Maaddooyin lama helin xilligan.</p>
                            )}
                        </div>
                    )}

                    {activeTab === 'attendance' && (
                        <div>
                            <h3 className="text-base font-bold text-slate-800 mb-4">Diiwaanka Xaadiriska</h3>
                            {attendance.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse text-sm">
                                        <thead>
                                            <tr className="border-b border-slate-200 text-xs uppercase text-slate-400">
                                                <th className="py-2.5 px-3">Taariikhda</th>
                                                <th className="py-2.5 px-3">Xaaladda</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {attendance.map((row, idx) => (
                                                <tr key={row.id || idx}>
                                                    <td className="py-2.5 px-3 text-slate-700">
                                                        {row.date ? String(row.date).split('T')[0] : String(row.createdAt || '').split('T')[0]}
                                                    </td>
                                                    <td className="py-2.5 px-3">
                                                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700">
                                                            {row.status || row.state || 'Present'}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <p className="text-sm text-slate-400">Wali xog xaadiris ah laguma diiwaangelin ardaygan.</p>
                            )}
                        </div>
                    )}

                    {activeTab === 'results' && (
                        <div>
                            <h3 className="text-base font-bold text-slate-800 mb-4">Dhibcaha & Natiijooyinka</h3>
                            {results.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse text-sm">
                                        <thead>
                                            <tr className="border-b border-slate-200 text-xs uppercase text-slate-400">
                                                <th className="py-2.5 px-3">Maaddada / Imtixaanka</th>
                                                <th className="py-2.5 px-3">Dhibcaha</th>
                                                <th className="py-2.5 px-3">Grade</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {results.map((m, idx) => {
                                                const subjectLabel =
                                                    m.subjectName ||
                                                    m.subject?.subjectName ||
                                                    subjectNameById[String(m.subjectId)] ||
                                                    (m.subjectId ? `Maaddo #${m.subjectId}` : `Imtixaan #${idx + 1}`);

                                                const scoreText =
                                                    m.marksObtained !== undefined && m.marksObtained !== null
                                                        ? m.totalMarks
                                                            ? `${m.marksObtained} / ${m.totalMarks}`
                                                            : `${m.marksObtained}`
                                                        : (m.score ?? m.marks ?? m.total ?? 'N/A');

                                                return (
                                                    <tr key={m.id || idx}>
                                                        <td className="py-2.5 px-3 text-slate-700 font-medium">{subjectLabel}</td>
                                                        <td className="py-2.5 px-3 font-bold text-indigo-700">{scoreText}</td>
                                                        <td className="py-2.5 px-3 font-semibold text-emerald-700">{m.grade || '-'}</td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <p className="text-sm text-slate-400">Wali dhibco laguma soo gudbin ardaygan.</p>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StudentDashboard;