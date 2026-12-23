import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, BookOpen, Calendar, MapPin, Phone, Mail, User } from 'lucide-react';

const StudentProfile = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [student, setStudent] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStudentDetails = async () => {
            try {
                const res = await axios.get(`http://localhost:5000/api/students/${id}`);
                const data = res.data.student || res.data;
                setStudent(data);
                setLoading(false);
            } catch (err) {
                console.error("Error fetching student details:", err);
                setLoading(false);
            }
        };
        fetchStudentDetails();
    }, [id]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-slate-50">
                <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!student) {
        return (
            <div className="p-8 text-center font-bold text-slate-500">
                Ardayga laguma kalaso helin database-ka Mamule!
            </div>
        );
    }

    return (
        <div className="p-8 bg-slate-50 min-h-screen font-sans flex flex-col items-center">
            
            {/* Header / Back Button */}
            <div className="max-w-2xl w-full mb-4 flex justify-start">
                <button onClick={() => navigate(-1)} className="px-5 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 hover:bg-slate-100 transition shadow-sm">
                    <ArrowLeft size={14} /> Back to List
                </button>
            </div>

            {/* Main Content Box */}
            <div className="bg-white rounded-[35px] shadow-sm border border-slate-100 max-w-2xl w-full overflow-hidden">
                
                {/* Profile Header */}
                <div className="p-8 border-b border-slate-100 flex items-center gap-6 bg-slate-50/50">
                    <img 
                        src={student.photo ? `http://localhost:5000${student.photo}` : `https://ui-avatars.com/api/?name=${student.firstName}&size=150`} 
                        className="w-24 h-24 rounded-3xl object-cover border-4 border-white shadow-md" 
                        alt="" 
                    />
                    <div className="space-y-1">
                        <span className="px-3 py-0.5 bg-blue-600 text-white rounded-lg font-black text-[10px] uppercase tracking-widest inline-block">
                            {student.studentID || "No ID"}
                        </span>
                        <h3 className="text-2xl font-black text-slate-800 leading-tight">
                            {student.firstName} {student.lastName}
                        </h3>
                        <p className="text-xs font-bold text-slate-400 flex items-center gap-1">
                            <Mail size={12}/> {student.email}
                        </p>
                    </div>
                </div>

                {/* Body Blocks */}
                <div className="p-8 space-y-6">
                    
                    {/* Grid Box */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        
                        {/* ACADEMIC INFO */}
                        <div className="bg-slate-50/60 p-5 rounded-2xl border border-slate-100/80 space-y-3">
                            <h5 className="text-[10px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                                <BookOpen size={12}/> Academic Info
                            </h5>
                            <p className="text-sm font-bold text-slate-700">Class-ka: <span className="font-black text-blue-600">{student.classInfo?.className || student.Class?.className || "Not Set"}</span></p>
                            <p className="text-sm font-bold text-slate-700">Shift-iga: <span className="font-black text-slate-800 uppercase text-xs">{student.shift || "Morning"}</span></p>
                        </div>

                        {/* CONTACT INFO */}
                        <div className="bg-slate-50/60 p-5 rounded-2xl border border-slate-100/80 space-y-3">
                            <h5 className="text-[10px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                                <Phone size={12}/> Contact Info
                            </h5>
                            <p className="text-sm font-bold text-slate-700">Mobile-ka: <span className="font-black text-slate-800">{student.phone || "N/A"}</span></p>
                            <p className="text-sm font-bold text-slate-700">Waalidka: <span className="font-black text-slate-800">
                                {student.parentInfo ? `${student.parentInfo.firstName} ${student.parentInfo.lastName}` : (student.Parent ? `${student.Parent.firstName} ${student.Parent.lastName}` : "No Guardian")}
                            </span></p>
                            <p className="text-sm font-bold text-slate-700">Gender-ka: <span className="font-black text-slate-800">{student.gender || "Male"}</span></p>
                        </div>

                    </div>

                    {/* REGISTRATION & LOCATION */}
                    <div className="bg-slate-50/60 p-5 rounded-2xl border border-slate-100/80 space-y-2">
                        <h5 className="text-[10px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                            <Calendar size={12}/> Registration & Location
                        </h5>
                        <p className="text-sm font-bold text-slate-700">Taariikhda Is-diiwaangelinta: <span className="font-black text-green-600">{(student.dayOfRegistration || student.dateOfBirth || "").split('T')[0]}</span></p>
                        <p className="text-sm font-bold text-slate-700 flex items-center gap-1">Address: <span className="font-black text-slate-800"><MapPin size={12} className="inline mr-1 text-slate-400"/>{student.address || "N/A"}</span></p>
                        <p className="text-sm font-bold text-slate-700">Status-ka: <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-green-100 text-green-600">{student.status || "Active"}</span></p>
                    </div>

                    {/* NEW MAADOOYINKA & MACALLIMIINTA (ASSIGNED SUBJECTS & TEACHERS) */}
                    {/* NEW MAADOOYINKA & MACALLIMIINTA (ASSIGNED SUBJECTS & TEACHERS) */}
<div className="bg-slate-50/60 p-5 rounded-2xl border border-slate-100/80 space-y-3">
    <h5 className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Maadooyinka & Macallimiinta (Subjects & Teachers)</h5>
    <div className="grid grid-cols-1 gap-2">
        {/* 🚀 SXB FIX: Waxaan hubineynaa haddii ay ku jirto student.subjects ama student.Subjects */}
        {student && (student.subjects || student.Subjects) && (student.subjects || student.Subjects).length > 0 ? (
            (student.subjects || student.Subjects).map(sub => {
                // Halkaan wuxuu ka soo dhex jiidayaa macallinka maadada u qoran
                const teacher = sub.teacherInfo || sub.Teacher;
                const tName = teacher ? `${teacher.firstName} ${teacher.lastName}` : "No Teacher Assigned";
                
                return (
                    <div key={sub.id} className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm flex justify-between items-center">
                        <span className="text-xs font-black text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100">
                            {sub.subjectName || sub.name}
                        </span>
                        <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                            <User size={12} className="text-slate-400" /> {tName}
                        </span>
                    </div>
                );
            })
        ) : (
            <span className="text-xs text-slate-400 italic font-bold p-2">Ardaygan wax maadooyin ah looma xirin.</span>
        )}
    </div>
</div>

                </div>
            </div>
        </div>
    );
};

export default StudentProfile;