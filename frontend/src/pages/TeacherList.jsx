// src/components/TeacherList.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Search, Edit, Trash2, GraduationCap, UserPlus } from 'lucide-react';

const TeacherList = () => {
    const [teachers, setTeachers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) { navigate('/'); } 
        else { 
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            fetchTeachers(); 
        }
    }, [navigate]);

    const fetchTeachers = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/teachers');
            setTeachers(res.data);
        } catch (err) { console.error(err); }
    };

    const deleteTeacher = async (id) => {
        if (window.confirm("Ma hubtaa inaad tirtirto macallinkan?")) {
            try {
                await axios.delete(`http://localhost:5000/api/teachers/${id}`);
                fetchTeachers();
            } catch (err) { alert("Waa lala rabi waayey in la tirtiro!"); }
        }
    };

    const filteredTeachers = teachers.filter(t => 
        (t.firstName && t.firstName.toLowerCase().includes(searchTerm.toLowerCase())) || 
        (t.teacherID && t.teacherID.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (t.subject && t.subject.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="p-8 bg-slate-50 min-h-screen">
            {/* Header-ka Bogga */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
                <div className="flex items-center gap-3">
                    <GraduationCap size={36} className="text-green-600" />
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800">Liiska Waasaca ah ee Macallimiinta</h2>
                        <p className="text-sm text-slate-500">Halkan ka eeg, ka raadi, kana maamul dhammaan macallimiinta dugsiga</p>
                    </div>
                </div>
                {/* Badanka kugu celinaya foomka diiwaangelinta */}
                <button 
                    onClick={() => navigate('/teachers/add')} 
                    className="flex items-center gap-2 bg-green-600 text-white px-5 py-3 rounded-xl font-bold hover:bg-green-700 transition shadow-sm self-start md:self-auto"
                >
                    <UserPlus size={20} />
                    Diiwaangeli Macallin Cusub
                </button>
            </div>

            {/* SECTIONS-KA RAADINTA */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-white flex items-center gap-3">
                    <Search size={22} className="text-slate-400" />
                    <input 
                        type="text" 
                        placeholder="Raadi macallin (Magac, ID, ama Maaddo)..." 
                        className="bg-transparent outline-none w-full text-slate-700 p-1" 
                        onChange={(e) => setSearchTerm(e.target.value)} 
                    />
                </div>

                {/* TABLE-KA OO WAASAC AH */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[1000px]">
                        <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-bold border-b border-slate-100">
                            <tr>
                                <th className="p-4">Sawirka</th>
                                <th className="p-4">ID</th>
                                <th className="p-4">Magaca Gacanta</th>
                                <th className="p-4">Email</th>
                                <th className="p-4">Maaddada</th>
                                <th className="p-4">Telefoonka</th>
                                <th className="p-4">Mushaharka</th>
                                <th className="p-4">Shift</th>
                                <th className="p-4">Status</th> {/* 👈 Kan ku dar */}
                                <th className="p-4 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredTeachers.map(t => (
                                <tr key={t.teacherID} className="hover:bg-slate-50/50 transition">
                                    <td className="p-4">
                                        {t.image ? (
                                            <img src={`http://localhost:5000${t.image}`} alt="Avatar" className="w-12 h-12 rounded-full object-cover border border-slate-200" />
                                        ) : (
                                            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 text-xs font-bold border border-slate-200">No Img</div>
                                        )}
                                    </td>
                                    <td className="p-4 font-bold text-green-600">{t.teacherID}</td>
                                    <td className="p-4 font-medium text-slate-800">{t.firstName} {t.lastName}</td>
                                    <td className="p-4 text-slate-600 text-sm">{t.email}</td>
                                    <td className="p-4">
                                        <span className="px-3 py-1 bg-green-50 rounded-full text-xs font-bold text-green-700">{t.subject}</span>
                                    </td>
                                    <td className="p-4 text-slate-600 text-sm">{t.phone}</td>
                                    <td className="p-4 font-semibold text-slate-700">${t.salary}</td>
                                    <td className="p-4"><span className="text-sm text-slate-600">{t.shift}</span></td>
                                    <td className="p-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${t.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                            {t.status}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex justify-center gap-2">
                                            {/* Marka Edit la riixo wuxuu u gudbinayaa bogga foomka isagoo ID-ga wata */}
                                            <button onClick={() => navigate(`/teachers/edit/${t.teacherID}`)} className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition"><Edit size={18} /></button>
                                            <button onClick={() => deleteTeacher(t.teacherID)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"><Trash2 size={18} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredTeachers.length === 0 && (
                        <div className="p-8 text-center text-slate-400">Wax macallin ah oo la helay ma jiro sxb.</div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TeacherList;