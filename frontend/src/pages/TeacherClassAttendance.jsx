import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Save } from 'lucide-react';

const API_BASE = import.meta.env?.VITE_API_URL || 'http://localhost:5000';

const TeacherClassAttendance = () => {
    const { classId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const token = localStorage.getItem('token');

    const [students, setStudents] = useState([]);
    const [statusMap, setStatusMap] = useState({});
    const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const loadStudents = async () => {
            setLoading(true);
            setError('');
            try {
                const res = await axios.get(
                    `${API_BASE}/api/attendance/class/${classId}/students`,
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                const list = res.data?.data || [];
                setStudents(list);

                const initial = {};
                list.forEach((s) => { initial[s.studentId] = 'Present'; });
                setStatusMap(initial);
            } catch (err) {
                setError(err.response?.data?.message || 'Lama heli karo ardayda fasalkan.');
                setStudents([]);
            } finally {
                setLoading(false);
            }
        };

        if (!token) {
            navigate('/login', { replace: true });
            return;
        }
        loadStudents();
    }, [classId, token, navigate]);

    const handleSave = async () => {
        setSaving(true);
        try {
            const records = students.map((s) => ({
                studentId: s.studentId,
                status: statusMap[s.studentId] || 'Present'
            }));
            await axios.post(
                `${API_BASE}/api/attendance/save`,
                { classId, date, records },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            alert('Xaadirinta fasalkan waa la kaydiyay!');
        } catch (err) {
            alert(err.response?.data?.message || 'Cilad kaydinta xaadirinta.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 p-6">
            <div className="max-w-4xl mx-auto space-y-5">
                <div className="bg-white p-5 rounded-2xl border border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => navigate('/teacher-dashboard')}
                            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 cursor-pointer"
                        >
                            <ArrowLeft size={18} />
                        </button>
                        <div>
                            <h1 className="text-lg font-bold text-slate-800">
                                {location.state?.className || `Class ${classId}`}
                            </h1>
                            <p className="text-xs text-slate-500">Ardayda fasalkan oo keliya</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <input
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="border border-slate-200 rounded-xl px-3 py-2 text-xs"
                        />
                        <button
                            type="button"
                            onClick={handleSave}
                            disabled={saving || students.length === 0}
                            className="flex items-center gap-1.5 bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-bold disabled:opacity-50 cursor-pointer"
                        >
                            <Save size={14} />
                            {saving ? 'Kaydinaya...' : 'Kaydi'}
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-xl text-sm">
                        {error}
                    </div>
                )}

                <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
                    {loading ? (
                        <p className="p-6 text-sm text-slate-500">Waa la soo rarayaa ardayda...</p>
                    ) : students.length === 0 ? (
                        <p className="p-6 text-sm text-slate-500">Fasalkan arday kuma jiraan.</p>
                    ) : (
                        <table className="w-full text-sm">
                            <thead className="bg-slate-50 text-slate-600 text-xs">
                                <tr>
                                    <th className="text-left p-3">Student ID</th>
                                    <th className="text-left p-3">Magaca Ardayga</th>
                                    <th className="text-left p-3">Xaadirinta</th>
                                </tr>
                            </thead>
                            <tbody>
                                {students.map((s) => (
                                    <tr key={s.studentId} className="border-t border-slate-100">
                                        <td className="p-3 font-mono text-xs">{s.studentId}</td>
                                        <td className="p-3 font-medium text-slate-800">
                                            {s.firstName} {s.lastName}
                                        </td>
                                        <td className="p-3">
                                            <select
                                                value={statusMap[s.studentId] || 'Present'}
                                                onChange={(e) =>
                                                    setStatusMap((prev) => ({ ...prev, [s.studentId]: e.target.value }))
                                                }
                                                className="border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs"
                                            >
                                                <option value="Present">Present</option>
                                                <option value="Absent">Absent</option>
                                                <option value="Late">Late</option>
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TeacherClassAttendance;