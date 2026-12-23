import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_BASE = import.meta.env?.VITE_API_URL || 'http://localhost:5000';

const normalizeRole = (r) =>
    String(r || '')
        .trim()
        .toLowerCase()
        .replace(/[\s_-]+/g, '');

const getDashboardByRole = (role) => {
    const key = normalizeRole(role);
    if (key === 'admin' || key === 'superadmin' || key === 'superuser') return '/dashboard';
    if (key === 'director') return '/director-dashboard';
    if (key === 'headteacher') return '/headteacher-dashboard';
    if (key === 'teacher') return '/teacher-dashboard';
    if (key === 'finance') return '/student-fees';
    if (key === 'parent') return '/parent-dashboard';
    if (key === 'student') return '/student-dashboard';
    return '/teacher-dashboard';
};

const Login = () => {
    const [selectedRole, setSelectedRole] = useState('Admin');
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const roles = [
        { id: 'Admin', label: 'Admin', icon: '👑', color: 'from-blue-500 to-indigo-600' },
        { id: 'Director', label: 'Director', icon: '🏛️', color: 'from-purple-500 to-pink-600' },
        { id: 'HeadTeacher', label: 'Head Teacher', icon: '📚', color: 'from-amber-500 to-orange-600' },
        { id: 'Teacher', label: 'Teacher', icon: '👨‍🏫', color: 'from-emerald-500 to-teal-600' },
        { id: 'Finance', label: 'Finance', icon: '💰', color: 'from-green-500 to-emerald-700' },
        { id: 'Parent', label: 'Parent', icon: '👪', color: 'from-cyan-500 to-blue-600' },
        { id: 'Student', label: 'Student', icon: '🎓', color: 'from-rose-500 to-red-600' }
    ];

    useEffect(() => {
        const savedId = localStorage.getItem('savedIdentifier');
        const savedRole = localStorage.getItem('savedRole');
        if (savedRole && roles.some((r) => r.id === savedRole)) {
            setSelectedRole(savedRole);
        }
        if (savedId) {
            setIdentifier(savedId);
            setRememberMe(true);
        }
    }, []);

    const getFieldDetails = () => {
        if (selectedRole === 'Student') {
            return {
                label: 'Student ID',
                placeholder: 'Tusaale: STD-1001',
                icon: '🆔',
                type: 'text'
            };
        }
        if (selectedRole === 'Parent') {
            return {
                label: 'Phone Number',
                placeholder: 'Tusaale: 61XXXXXXX',
                icon: '📞',
                type: 'tel'
            };
        }
        if (selectedRole === 'Teacher') {
            return {
                label: 'Email ama Teacher ID',
                placeholder: 'macallin@alhalim.edu ama 20250004',
                icon: '👨‍🏫',
                type: 'text'
            };
        }
        return {
            label: 'Email Address',
            placeholder: 'name@alhalim.edu',
            icon: '✉️',
            type: 'email'
        };
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setLoading(true);

        try {
            const cleanIdentifier = identifier.trim();
            const roleKey = normalizeRole(selectedRole);
            const payload = {
                identifier: cleanIdentifier,
                email: cleanIdentifier,
                password,
                role: roleKey
            };

            const res = await axios.post(`${API_BASE}/api/auth/login`, payload, {
                headers: { 'Content-Type': 'application/json' }
            });

            if (res.data && res.data.token) {
                const rawUser = res.data.user || {};
                const resolvedRole = normalizeRole(rawUser.role || selectedRole);

                const normalizedUser = {
                    ...rawUser,
                    studentId:
                        rawUser.studentId ||
                        rawUser.studentID ||
                        (resolvedRole === 'student' ? cleanIdentifier : ''),
                    teacherID:
                        rawUser.teacherID ||
                        (resolvedRole === 'teacher' ? cleanIdentifier : ''),
                    id:
                        rawUser.id ||
                        rawUser.teacherID ||
                        rawUser.studentId ||
                        rawUser.studentID ||
                        cleanIdentifier,
                    role: resolvedRole
                };

                localStorage.setItem('token', res.data.token);
                localStorage.setItem('user', JSON.stringify(normalizedUser));
                axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;

                if (rememberMe) {
                    localStorage.setItem('savedIdentifier', cleanIdentifier);
                    localStorage.setItem('savedRole', selectedRole);
                } else {
                    localStorage.removeItem('savedIdentifier');
                    localStorage.removeItem('savedRole');
                }

                setMessage('Guul! Si guul leh ayaad u soo gashay.');

                const targetRoute = getDashboardByRole(resolvedRole);
                setTimeout(() => {
                    navigate(targetRoute, { replace: true });
                }, 400);
            } else {
                setMessage('Cilad: Server-ku token ma soo celin.');
            }
        } catch (error) {
            console.error('Axios Error Details:', error.response || error);
            const status = error.response?.status;
            const backendMsg = error.response?.data?.message;

            if (backendMsg) {
                setMessage(`Cilad (${status || 'Error'}): ${backendMsg}`);
            } else if (!error.response) {
                setMessage(`Cilad Network: Lama gaari karo server-ka (${API_BASE}). Hubi in backend-ku shidan yahay.`);
            } else {
                setMessage(`Cilad (${status}): Xogta aad gelisay ama Password-ka waa khaldan yahay!`);
            }
        } finally {
            setLoading(false);
        }
    };

    const fieldInfo = getFieldDetails();

    return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
            <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

            <div className="max-w-2xl w-full bg-slate-800/80 backdrop-blur-2xl rounded-3xl shadow-2xl border border-slate-700/60 p-8 sm:p-10 relative z-10">
                <div className="text-center mb-8">
                    <span className="px-3 py-1 bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[11px] font-bold uppercase tracking-wider rounded-full">
                        Al-Halim School Portal
                    </span>
                    <h2 className="text-2xl font-black text-white mt-3 tracking-tight">Soo Dhawoow</h2>
                    <p className="text-xs text-slate-400 mt-1">
                        Fadlan dooro doorkaaga oo gali xogtaada si aad u gasho nidaamka
                    </p>
                </div>

                {/* Role Selector Grid */}
                <div className="mb-8">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 text-center">
                        I am a / An:
                    </label>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                        {roles.map((r) => {
                            const isSelected = selectedRole === r.id;
                            return (
                                <button
                                    key={r.id}
                                    type="button"
                                    onClick={() => {
                                        setSelectedRole(r.id);
                                        setIdentifier('');
                                        setPassword('');
                                        setMessage('');
                                    }}
                                    className={`flex flex-col items-center justify-center p-3 rounded-2xl transition-all duration-300 cursor-pointer ${
                                        isSelected
                                            ? `bg-gradient-to-br ${r.color} text-white shadow-lg scale-105 ring-2 ring-white/20`
                                            : 'bg-slate-900/60 text-slate-400 hover:bg-slate-700/50 hover:text-white border border-slate-700/50'
                                    }`}
                                >
                                    <span className="text-xl mb-1.5">{r.icon}</span>
                                    <span className="text-[10px] font-bold text-center leading-tight truncate w-full">
                                        {r.label}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Dynamic Identifier Input */}
                    <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                            {fieldInfo.label}
                        </label>
                        <div className="relative">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400 text-sm">
                                {fieldInfo.icon}
                            </span>
                            <input
                                type={fieldInfo.type}
                                name="identifier"
                                placeholder={fieldInfo.placeholder}
                                value={identifier}
                                onChange={(e) => setIdentifier(e.target.value)}
                                className="w-full pl-11 pr-4 py-3.5 bg-slate-900/60 border border-slate-700 rounded-2xl text-xs font-semibold text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition shadow-inner"
                                required
                            />
                        </div>
                    </div>

                    {/* Password Input */}
                    <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                            Password
                        </label>
                        <div className="relative">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400 text-sm">
                                🔒
                            </span>
                            <input
                                type="password"
                                name="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full pl-11 pr-4 py-3.5 bg-slate-900/60 border border-slate-700 rounded-2xl text-xs font-semibold text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition shadow-inner"
                                required
                            />
                        </div>
                    </div>

                    {/* Remember Me & Forgot Password */}
                    <div className="flex items-center justify-between text-xs font-medium text-slate-400 pt-1">
                        <label className="flex items-center gap-2 cursor-pointer hover:text-slate-300">
                            <input
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-blue-500 focus:ring-blue-500 cursor-pointer"
                            />
                            Xasuusnow xogtayda
                        </label>
                        <a
                            href="#forgot"
                            onClick={(e) => e.preventDefault()}
                            className="text-blue-400 hover:text-blue-300 hover:underline"
                        >
                            Hawl ma ku ilowday password-ka?
                        </a>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full mt-2 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-2xl text-xs font-extrabold uppercase tracking-wider transition-all duration-300 shadow-lg shadow-blue-600/30 cursor-pointer active:scale-98 disabled:opacity-50"
                    >
                        {loading ? 'Fadlan sug...' : 'Soo Gal (Log in)'}
                    </button>
                </form>

                {/* Message Alert */}
                {message && (
                    <div
                        className={`mt-5 p-3.5 rounded-2xl text-xs font-bold text-center border animate-fade-in ${
                            message.includes('Guul')
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                        }`}
                    >
                        {message}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Login;