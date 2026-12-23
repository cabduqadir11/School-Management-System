import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Edit, Trash2 } from 'lucide-react'; // 🚀 Lagu daray Icons-ka

const ClassRoutineForm = () => {
    const [classes, setClasses] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [routines, setRoutines] = useState([]); 
    const [editingId, setEditingId] = useState(null); // 🚀 Loogu talagalay Update-ka
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        classId: '',
        subjectId: '',
        dayOfWeek: 'Saturday',
        startTime: '',
        endTime: '',
        periodNumber: ''
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const classRes = await axios.get('http://localhost:5000/api/classes');
                const subjectRes = await axios.get('http://localhost:5000/api/subjects');
                setClasses(classRes.data);
                setSubjects(subjectRes.data);
                fetchRoutines();
            } catch (err) {
                console.error("Xogta waa la soo kaxayn waayay sxb:", err);
            }
        };
        fetchData();
    }, []);

    const fetchRoutines = async () => {
        try {
            const routineRes = await axios.get('http://localhost:5000/api/routines');
            setRoutines(routineRes.data);
        } catch (err) {
            console.log("Backend GET Route-ka routines wali lama dhisin ama cilad baa jirta sxb.");
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');

        try {
            if (editingId) {
                // 🚀 UPDATE (PUT) ACTION
                const response = await axios.put(`http://localhost:5000/api/routines/${editingId}`, formData);
                setMessage(response.data.message || "Jadwalka waa la cusboonaysiiyay!");
                setEditingId(null);
            } else {
                // 🚀 CREATE (POST) ACTION
                const response = await axios.post('http://localhost:5000/api/routines', formData);
                setMessage(response.data.message || 'Jadwalka waa la kaydiyey!');
            }
            fetchRoutines();
        } catch (err) {
            setError(err.response?.data?.message || 'Cilad ayaa dhacday sxb!');
        } finally {
            setFormData({
                classId: '',
                subjectId: '',
                dayOfWeek: 'Saturday',
                startTime: '',
                endTime: '',
                periodNumber: ''
            });
        }
    };

    // 🚀 DELETE ACTION SXB
    const deleteRoutine = async (id) => {
        if (window.confirm("Ma hubtaa inaad tirtirto jadwalkaan sxb?")) {
            try {
                const response = await axios.delete(`http://localhost:5000/api/routines/${id}`);
                alert(response.data.message || "Jadwalka waa la tirtiray!");
                fetchRoutines();
            } catch (err) {
                alert("Waa la tirtiri waayay jadwalka sxb!");
            }
        }
    };

    // 🚀 SXB NEW: Shaqadaan waxay 14:30 u beddelaysaa 02:30 PM, 09:15-na waxay ka dhigaysaa 09:15 AM
const formatTo12Hour = (timeString) => {
    if (!timeString) return '';
    // Haddii ay saacaddu waddo ilbiriqsiyo (sida 15:30:00), inta hore oo kaliya ayaan qaadanaynaa
    const [hours, minutes] = timeString.split(':');
    let hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    
    hour = hour % 12;
    hour = hour ? hour : 12; // Saacadda '0' waxay u dhigantaa '12'
    
    // Ku dar '0' inta ka horreysa haddii ay hal lambar tahay (sida 9 -> 09)
    const strHour = hour < 10 ? '0' + hour : hour;
    const strMinutes = minutes;
    
    return `${strHour}:${strMinutes} ${ampm}`;
};

    return (
        <div className="p-8 bg-slate-50 min-h-screen space-y-10">
            {/* QAYBTA FOOMKA */}
            <div className="max-w-2xl mx-auto p-8 bg-white rounded-[30px] shadow-xl border border-slate-100">
                <h2 className="text-2xl font-black text-slate-800 mb-6 text-center tracking-wide uppercase">
                    {editingId ? "🔄 Cusboonaysii Jadwalka Xiisada" : "Abuur Jadwalka Xiisadaha (Class Routine)"}
                </h2>

                {message && <div className="p-4 mb-4 text-sm font-bold text-green-700 bg-green-50 rounded-[15px] border border-green-200">{message}</div>}
                {error && <div className="p-4 mb-4 text-sm font-bold text-red-700 bg-red-50 rounded-[15px] border border-red-200">{error}</div>}

                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Dooro Class */}
                    <div className="space-y-2">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-2">Dooro Class</label>
                        <select name="classId" value={formData.classId} onChange={handleChange} required className="w-full p-4 bg-slate-50 border border-slate-200 rounded-[20px] font-bold text-slate-700 text-sm shadow-sm outline-none">
                            <option value="">-- Dooro Class (Section / Shift) --</option>
                            {classes.map((c) => (
                                <option key={c.id} value={c.id}>{c.className} - {c.section} ({c.shift})</option>
                            ))}
                        </select>
                    </div>

                    {/* Dooro Maado (Subject) */}
                    <div className="space-y-2">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-2">Dooro Maado (Subject)</label>
                        <select name="subjectId" value={formData.subjectId} onChange={handleChange} required className="w-full p-4 bg-slate-50 border border-slate-200 rounded-[20px] font-bold text-slate-700 text-sm shadow-sm outline-none">
                            <option value="">-- Dooro Maado --</option>
                            {subjects.map((s) => (
                                <option key={s.id} value={s.id}>{s.subjectName}</option>
                            ))}
                        </select>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Maalinta */}
                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-2">Maalinta (Day)</label>
                            <select name="dayOfWeek" value={formData.dayOfWeek} onChange={handleChange} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-[20px] font-bold text-slate-700 text-sm shadow-sm outline-none">
                                <option value="Saturday">Saturday</option>
                                <option value="Sunday">Sunday</option>
                                <option value="Monday">Monday</option>
                                <option value="Tuesday">Tuesday</option>
                                <option value="Wednesday">Wednesday</option>
                                <option value="Thursday">Thursday</option>
                                <option value="Friday">Friday</option>
                            </select>
                        </div>

                        {/* Lambarka Xiisada */}
                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-2">Xiisada Mitaad (Period No.)</label>
                            <input type="number" name="periodNumber" value={formData.periodNumber} onChange={handleChange} placeholder="Sida: 1, 2, 3..." className="w-full p-4 bg-slate-50 border border-slate-200 rounded-[20px] font-bold text-slate-700 text-sm shadow-sm outline-none" />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Xilliga ay bilaabaneyso */}
                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-2">Xilliga Bilaabashada (Start Time)</label>
                            <input type="time" name="startTime" value={formData.startTime} onChange={handleChange} required className="w-full p-4 bg-slate-50 border border-slate-200 rounded-[20px] font-bold text-slate-700 text-sm shadow-sm outline-none" />
                        </div>

                        {/* Xilliga ay dhammaaneyso */}
                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-2">Xilliga Dhammaadka (End Time)</label>
                            <input type="time" name="endTime" value={formData.endTime} onChange={handleChange} required className="w-full p-4 bg-slate-50 border border-slate-200 rounded-[20px] font-bold text-slate-700 text-sm shadow-sm outline-none" />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <button type="submit" className="w-full py-4 mt-4 bg-blue-600 hover:bg-blue-700 text-white font-black text-sm uppercase tracking-wider rounded-[20px] shadow-lg transition duration-200 transform active:scale-95">
                            {editingId ? "Cusboonaysii Jadwalka" : "Save Routine (Keydi Jadwalka)"}
                        </button>
                        {editingId && (
                            <button type="button" onClick={() => { setEditingId(null); setFormData({ classId: '', subjectId: '', dayOfWeek: 'Saturday', startTime: '', endTime: '', periodNumber: '' }); }} className="w-full py-3 bg-slate-100 text-slate-500 font-bold text-sm rounded-[20px] hover:bg-slate-200 transition">
                                Jooji Beddelidda
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {/* QAYBTA TABLE-KA */}
            <div className="max-w-5xl mx-auto bg-white rounded-[25px] shadow-md border border-slate-200/60 overflow-hidden">
                <div className="p-5 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="font-black text-sm uppercase tracking-wider text-slate-500">Liiska Jadwalka Xiisadaha Diiwángashan</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50 border-b border-slate-100 text-slate-400 uppercase text-[11px] font-black tracking-wider">
                            <tr>
                                <th className="p-4 pl-6">Fasalka (Class)</th>
                                <th className="p-4">Maaddada (Subject)</th>
                                <th className="p-4">Maalinta (Day)</th>
                                <th className="p-4 text-center">Xiisadda (Period)</th>
                                <th className="p-4 text-center">Saacadda (Time)</th>
                                <th className="p-4 pr-6 text-center">Maareynta</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-semibold text-slate-700 text-sm">
    {routines.length === 0 ? (
        <tr>
            <td colSpan="6" className="p-8 text-center font-bold text-slate-400">
                Wali wax jadwal xiisad ah lama diwaangelin sxb!
            </td>
        </tr>
    ) : (
        routines.map((r) => {
            // 🚀 SXB FIX: Halkaan waxaan ku xaqiijineynaa haddii uu Backend-ku magaca ku soo celiyey xaraf weyn ama xaraf yar
            const currentClass = r.Class || r.class;
            const currentSubject = r.Subject || r.subject;

            return (
                <tr key={r.id} className="hover:bg-slate-50/70 transition">
                    {/* 1. Magaca Fasalka (Class Name, Section & Shift) */}
                    <td className="p-4 pl-6 font-bold text-slate-800">
                        {currentClass && currentClass.className ? (
                            <div className="flex flex-col">
                                <span className="text-slate-900">{currentClass.className}</span>
                                <span className="text-xs text-slate-400 font-medium">
                                    {currentClass.section} {currentClass.shift ? `(${currentClass.shift})` : ''}
                                </span>
                            </div>
                        ) : (
                            <span className="text-xs text-red-400 bg-red-50 px-2 py-1 rounded">ID: {r.classId.substring(0, 8)}...</span>
                        )}
                    </td>

                    {/* 2. Magaca Maaddada (Subject Name) */}
                    <td className="p-4 text-blue-600 font-bold">
                        {currentSubject && currentSubject.subjectName ? (
                            <div className="flex flex-col">
                                <span>{currentSubject.subjectName}</span>
                                {currentSubject.subjectCode && (
                                    <span className="text-[11px] text-slate-400 font-normal">{currentSubject.subjectCode}</span>
                                )}
                            </div>
                        ) : (
                            <span className="text-xs text-red-400 bg-red-50 px-2 py-1 rounded">ID: {r.subjectId.substring(0, 8)}...</span>
                        )}
                    </td>

                    {/* 3. Maalinta */}
                    <td className="p-4">
                        <span className="px-2.5 py-1 bg-slate-100 rounded-lg text-xs font-bold text-slate-600">
                            {r.dayOfWeek}
                        </span>
                    </td>

                    {/* 4. Xiisadda Mitaad */}
                    <td className="p-4 text-center font-black text-amber-600">
                        {r.periodNumber}
                    </td>

                    {/* 5. Saacadda Bilaabashada iyo Dhammaadka */}
                    {/* 5. Saacadda Bilaabashada iyo Dhammaadka (12-Saac Format) */}
<td className="p-4 text-center text-xs font-bold text-slate-500">
    ⏱ {formatTo12Hour(r.startTime)} - {formatTo12Hour(r.endTime)}
</td>

                    {/* 6. badamada Edit iyo Delete */}
                    <td className="p-4 pr-6 text-center">
                        <div className="flex justify-center items-center gap-1">
                            <button onClick={() => { setEditingId(r.id); setFormData({ classId: r.classId, subjectId: r.subjectId, dayOfWeek: r.dayOfWeek, startTime: r.startTime, endTime: r.endTime, periodNumber: r.periodNumber }); }} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition">
                                <Edit size={15} />
                            </button>
                            <button onClick={() => deleteRoutine(r.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition">
                                <Trash2 size={15} />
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
        </div>
    );
};

export default ClassRoutineForm;