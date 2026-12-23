import React, { useState, useEffect } from 'react';
import axios from 'axios'; 
import { UserPlus, Eye, Edit, Trash2, CheckCircle, Camera, Loader2, Save, AlertTriangle, X, User, BookOpen, Calendar, MapPin, Phone, Mail, Printer } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Students = () => {
    const navigate = useNavigate();
    const [students, setStudents] = useState([]);
    const [parentList, setParentList] = useState([]);
    const [allSubjects, setAllSubjects] = useState([]); 
    const [classList, setClassList] = useState([]); 
    const [teacherList, setTeacherList] = useState([]); 
    const [selectedSubjects, setSelectedSubjects] = useState([]); 
    const [view, setView] = useState('list'); 
    const [isEditing, setIsEditing] = useState(false);
    const [selectedId, setSelectedId] = useState(null);
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);

    // 🛠️ State-yada Modal-ada (View iyo Delete)
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [studentToDelete, setStudentToDelete] = useState(null);
    const [showViewModal, setShowViewModal] = useState(false);
    const [studentToView, setStudentToView] = useState(null);

    const [formData, setFormData] = useState({
        id: '', // 👈 Tani waa ID-ga rasmiga ah ee aad gacanta ka qorayso sxb
        firstName: '', lastName: '', email: '', password: '',
        dayofregistration: '', gender: 'Male', phone: '', address: '',
        shift: 'Morning', classId: '', teacherId: '', parentId: '', status: 'Active'
    });

    useEffect(() => {
        fetchStudents();
        fetchParents();
        fetchSubjects(); 
        fetchClasses(); 
        fetchTeachers(); 
    }, []);

    const fetchStudents = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/students');
            const data = Array.isArray(res.data) ? res.data : (res.data.students || []);
            setStudents(data);
        } catch (err) { 
            console.error("Error fetching students", err); 
        }
    };

    const fetchParents = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/parents');
            const data = Array.isArray(res.data) ? res.data : (res.data.parents || []);
            setParentList(data);
        } catch (err) { console.error("Error fetching parents", err); }
    };

    const fetchSubjects = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/subjects');
            const data = Array.isArray(res.data) ? res.data : (res.data.subjects || []);
            setAllSubjects(data);
        } catch (err) { console.error("Error fetching subjects", err); }
    };

    const fetchClasses = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/classes');
            const data = Array.isArray(res.data) ? res.data : (res.data.classes || []);
            setClassList(data);
        } catch (err) { console.error("Error fetching classes", err); }
    };

    const fetchTeachers = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/teachers');
            const data = Array.isArray(res.data) ? res.data : (res.data.teachers || []);
            setTeacherList(data);
        } catch (err) { console.error("Error fetching teachers", err); }
    };

    const handleEdit = (student) => {
        const rawDate = student.dayOfRegistration || student.dayofregistration || student.dateOfBirth;
        
        // 🎯 Aqoonsiga rasmiga ah ee ardayga waa studentId
        const actualStudentId = student.studentId || student.id;

        setFormData({
            ...student,
            id: actualStudentId, // ✅ Hadda wuxuu si sax ah u qaadanayaa ID-gii sanduuqa (Tusaale: 20250010)
            dayofregistration: rawDate && rawDate !== 'Invalid date' ? rawDate.split('T')[0] : '',
            classId: student.classId || student.ClassId || '',
            teacherId: student.teacherId || student.teacherID || student.TeacherId || '', 
            parentId: student.parentId || student.ParentId || ''
        });

        // ✅ Halkan waxaa la rabaa in loo dhiibo actualStudentId si loo baddelo URL-ka undefined-ka ahaa!
        setSelectedId(actualStudentId); 
        
        setIsEditing(true);
        setView('add');
        
        if (student.subjects) {
            setSelectedSubjects(student.subjects.map(sub => sub.id));
        } else {
            setSelectedSubjects([]);
        }
    };

    const triggerViewModal = (student) => {
        setStudentToView(student);
        setShowViewModal(true);
    };

    const triggerDeleteConfirmation = (student) => {
        setStudentToDelete(student);
        setShowDeleteModal(true);
    };

    const handleConfirmDelete = async () => {
    if (!studentToDelete) return;
    setLoading(true);
    // Hubi haddii ardayga aqoonsigiisu yahay studentId ama id
    const deleteId = studentToDelete.studentId || studentToDelete.id;
    try {
        await axios.delete(`http://localhost:5000/api/students/${deleteId}`);
        setShowDeleteModal(false);
        setStudentToDelete(null);
        setLoading(false);
        fetchStudents(); 
    } catch (err) {
        setLoading(false);
        console.error("Error deleting student:", err);
        alert("Cilad baa dhacday xilli la tirtirayay ardayga.");
    }
};

    const handleSubjectCheckboxChange = (subjectId, isChecked) => {
        if (isChecked) {
            setSelectedSubjects([...selectedSubjects, subjectId]);
        } else {
            setSelectedSubjects(selectedSubjects.filter(id => id !== subjectId));
        }
    };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); 
    
    const data = new FormData();
    Object.keys(formData).forEach(key => {
        if (formData[key] !== null && formData[key] !== undefined && key !== 'dayofregistration') {
            data.append(key, formData[key]);
        }
    });
    
    // 🚀 Hubi in ID-ga gacanta laga soo qoray loo diro backend-ka
    data.append('studentId', formData.id || formData.studentId); 

    if (formData.teacherId) {
        data.append('teacherID', formData.teacherId);
        data.append('teacherId', formData.teacherId);
    }

    const registrationDate = formData.dayofregistration && formData.dayofregistration !== 'Invalid date'
        ? formData.dayofregistration 
        : new Date().toISOString().split('T')[0];

    data.append('dayOfRegistration', registrationDate);
    data.append('dateOfBirth', registrationDate); 

    if (file) {
        data.append('photo', file);
    }

    data.append('subjectIds', JSON.stringify(selectedSubjects));

    try {
        if (isEditing) {
            // 🎯 XALKA CILADDA: Haddii selectedId uu madhan yahay, toos uga soo qabo formData gudaheeda
            const currentId = selectedId || formData.studentId || formData.id;
            
            console.log("Waxaa la cusboonaysiinayaa ardayga ID-giisu yahay:", currentId);
            await axios.put(`http://localhost:5000/api/students/${currentId}`, data);
        } else {
            await axios.post('http://localhost:5000/api/students', data);
        }
        
        setLoading(false);
        setIsEditing(false);
        setFile(null);
        setSelectedSubjects([]); 
        setView('success');
        fetchStudents();
    } catch (err) { 
        setLoading(false);
        console.error("Update Error details:", err.response?.data);
        alert("Cilad: " + (err.response?.data?.message || "Hubi xogta aad gelisay sxb")); 
    }
};

    if (view === 'list') {
    return (
        <div className="p-8 bg-slate-50 min-h-screen font-sans relative">
            
            {/* 🖨️ CSS-ka Maareynta Daabacaadda: Wax kasta oo no-print ah wuu qariyo marka la daabacayo */}
            <style>{`
                @media print {
                    body * {
                        visibility: hidden;
                    }
                    .print-modal-content, .print-modal-content * {
                        visibility: visible;
                    }
                    .print-modal-content {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 105%;
                        box-shadow: none !important;
                        border: none !important;
                        padding: 0 !important;
                        margin: 0 !important;
                    }
                    .no-print {
                        display: none !important;
                    }
                }
            `}</style>
            
            {showViewModal && studentToView && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm no-print-backdrop">
                    {/* Class-ka 'print-modal-content' ayaa u oggolaanaya qaybtan kaliya inay daabaacato */}
                    <div className="print-modal-content bg-white rounded-[35px] shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-100 relative">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 sticky top-0 z-10">
                            <h4 className="text-lg font-black text-slate-800 uppercase italic flex items-center gap-2">
                                <User size={18} className="text-blue-600" /> Astaan Xogta Ardayga
                            </h4>
                            
                            {/* 🛠️ Qaybta Batoonada Sare: Waxaan ku darnay batoonka Daabacaadda */}
                            <div className="flex items-center gap-2 no-print">
                                <button 
                                    onClick={() => window.print()} 
                                    className="px-4 py-2 bg-blue-600 text-white font-black text-xs uppercase tracking-wider rounded-xl hover:bg-blue-700 shadow-md shadow-blue-100 flex items-center gap-2 transition"
                                >
                                    <Printer size={14} /> Daabac Xogta
                                </button>
                                <button onClick={() => setShowViewModal(false)} className="p-2 bg-white rounded-full text-slate-400 hover:text-slate-600 shadow-sm border border-slate-200 transition">
                                    <X size={16} />
                                </button>
                            </div>
                        </div>

                        <div className="p-8 space-y-8">
                            <div className="flex flex-col sm:flex-row items-center gap-6 bg-blue-50/50 p-6 rounded-[25px] border border-blue-100/50">
                                <img src={studentToView.photo ? `http://localhost:5000${studentToView.photo}` : `https://ui-avatars.com/api/?name=${studentToView.firstName}&size=150`} className="w-24 h-24 rounded-3xl object-cover border-4 border-white shadow-md" alt="" />
                                <div className="text-center sm:text-left space-y-1">
                                    <span className="px-3 py-1 bg-blue-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest">
                                        {/* ✅ Halkan waxaa la galiyay ID-gii saxda ahaa ee Database-ka */}
                                        {studentToView.studentId || studentToView.id || "No ID"}
                                    </span>
                                    <h3 className="text-2xl font-black text-slate-800 leading-tight">{studentToView.firstName} {studentToView.lastName}</h3>
                                    <p className="text-xs font-bold text-slate-400 flex items-center justify-center sm:justify-start gap-1"><Mail size={12}/> {studentToView.email}</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="bg-slate-50/60 p-5 rounded-2xl border border-slate-100 space-y-3">
                                    <h5 className="text-[10px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5"><BookOpen size={12}/> Academic Info</h5>
                                    <p className="text-sm font-bold text-slate-700">Class-ka: <span className="font-black text-blue-600">{studentToView.classInfo?.className || studentToView.Class?.className || "Not Set"}</span></p>
                                    <p className="text-sm font-bold text-slate-700">Macallinka: <span className="font-black text-slate-800">
                                        {studentToView.classInfo?.Teacher 
                                            ? `${studentToView.classInfo.Teacher.firstName} ${studentToView.classInfo.Teacher.lastName}` 
                                            : (studentToView.Class?.Teacher ? `${studentToView.Class.Teacher.firstName} ${studentToView.Class.Teacher.lastName}` : "No Teacher Assigned")}
                                    </span></p>
                                    <p className="text-sm font-bold text-slate-700">Shift-iga: <span className="font-black text-slate-800 uppercase text-xs">{studentToView.shift || "Morning"}</span></p>
                                </div>

                                <div className="bg-slate-50/60 p-5 rounded-2xl border border-slate-100 space-y-3">
                                    <h5 className="text-[10px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5"><Phone size={12}/> Contact Info</h5>
                                    <p className="text-sm font-bold text-slate-700">Mobile-ka: <span className="font-black text-slate-800">{studentToView.phone || "N/A"}</span></p>
                                    <p className="text-sm font-bold text-slate-700">Waalidka: <span className="font-black text-slate-800">
                                        {parentList.find(p => String(p.id || p._id) === String(studentToView.parentId || studentToView.ParentId)) 
                                            ? `${parentList.find(p => String(p.id || p._id) === String(studentToView.parentId || studentToView.ParentId)).firstName} ${parentList.find(p => String(p.id || p._id) === String(studentToView.parentId || studentToView.ParentId)).lastName}`
                                            : "No Guardian"}
                                    </span></p>
                                    <p className="text-sm font-bold text-slate-700">Gender-ka: <span className="font-black text-slate-800">{studentToView.gender || "Male"}</span></p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="bg-slate-50/60 p-5 rounded-2xl border border-slate-100 space-y-2">
                                    <h5 className="text-[10px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5"><Calendar size={12}/> Registration & Location</h5>
                                    <p className="text-sm font-bold text-slate-700">Taariikhda Is-diiwaangelinta: <span className="font-black text-green-600">{(studentToView.dayOfRegistration || studentToView.dateOfBirth || "").split('T')[0]}</span></p>
                                    <p className="text-sm font-bold text-slate-700 flex items-center gap-1">Address: <span className="font-black text-slate-800"><MapPin size={12} className="inline mr-1 text-slate-400"/>{studentToView.address || "N/A"}</span></p>
                                    <p className="text-sm font-bold text-slate-700">Status-ka: <span className={`text-[10px] font-black px-2 py-0.5 rounded-md ${studentToView.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>{studentToView.status || "Active"}</span></p>
                                </div>

                                <div className="bg-slate-50/60 p-5 rounded-2xl border border-slate-100 space-y-3">
                                    <h5 className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Maadooyinka Ardayga (Assigned Subjects)</h5>
                                    <div className="flex flex-wrap gap-2">
                                        {studentToView.subjects && studentToView.subjects.length > 0 ? (
                                            studentToView.subjects.map(sub => (
                                                <span key={sub.id} className="text-xs font-black bg-blue-600 text-white px-3 py-1.5 rounded-xl shadow-sm">
                                                    {sub.subjectName || sub.name}
                                                </span>
                                            ))
                                        ) : (
                                            <span className="text-xs text-slate-400 italic font-bold">Ardaygan wax maadooyin ah looma xirin.</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                            
                            {/* 🛠️ Batoonka Daabacaadda ee Qaybta Hoose ee foomka (Kaliya xilliga daabacaadda caadiga ah) */}
                            <div className="flex justify-end border-t border-slate-100 pt-6 no-print">
                                <button 
                                    onClick={() => setShowViewModal(false)} 
                                    className="px-6 py-3 bg-slate-100 text-slate-600 font-black text-xs uppercase tracking-widest rounded-2xl hover:bg-slate-200 transition"
                                >
                                    Xidh Daaqadda
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {showDeleteModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
                    <div className="bg-white p-8 rounded-[30px] shadow-2xl max-w-md w-full mx-4 border border-slate-100 text-center">
                        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-100">
                            <AlertTriangle size={32} />
                        </div>
                        <h4 className="text-xl font-black text-slate-800 uppercase italic">Ma Hubtaa sxb?</h4>
                        <p className="text-sm font-medium text-slate-500 mt-2">
                            Waxaad rabtaa inaad nidaamka ka tirtirto ardayga <span className="font-black text-slate-700">{studentToDelete?.firstName} {studentToDelete?.lastName}</span>. Xogtan dib looma soo celin karo!
                        </p>
                        <div className="flex gap-4 mt-8">
                            <button onClick={() => { setShowDeleteModal(false); setStudentToDelete(null); }} className="flex-1 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-2xl font-black text-xs uppercase tracking-widest transition">
                                Maya (Cancel)
                            </button>
                            <button onClick={handleConfirmDelete} disabled={loading} className="flex-1 py-3.5 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition flex items-center justify-center gap-2">
                                {loading ? <Loader2 className="animate-spin" size={16} /> : "Haa, Tirtir"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-black italic uppercase">Student <span className="text-blue-600">Module</span></h2>
                <button onClick={() => { 
                    setView('add'); 
                    setIsEditing(false); 
                    setSelectedSubjects([]); 
                    setFormData({ id: '', firstName: '', lastName: '', email: '', password: '', dayofregistration: '', gender: 'Male', phone: '', address: '', shift: 'Morning', status: 'Active', classId: '', teacherId: '', parentId: '' }); 
                }} className="bg-blue-600 text-white px-8 py-4 rounded-3xl font-black uppercase text-xs flex items-center gap-3 shadow-lg shadow-blue-200">
                    <UserPlus size={18} /> Register New Student
                </button>
            </div>

            <div className="bg-white rounded-[40px] shadow-sm overflow-hidden border border-slate-100">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        <tr>
                            <th className="p-5">ID Number</th>
                            <th className="p-5">Student Info</th>
                            <th className="p-5">Guardian</th>
                            <th className="p-5">Class</th>
                            <th className="p-5">Contact</th>
                            <th className="p-5">Teacher</th>
                            <th className="p-5">Subject</th>
                            <th className="p-5">Shift / Gender</th>
                            <th className="p-5">Status</th>
                            <th className="p-5 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {students.length === 0 ? (
                            <tr>
                                <td colSpan="10" className="p-10 text-center text-sm font-bold text-slate-400 italic">
                                    Weli wax arday ah kuma jiraan shaxda sxb...
                                </td>
                            </tr>
                        ) : (
                            students.map(s => {
                                const sID = s.parentId || s.ParentId || s.parent_id;
                                const parent = parentList.find(p => String(p.id || p._id) === String(sID));
                                const className = s.classInfo?.className || s.Class?.className || s.classId || s.ClassId || 'Not Set';
                                
                                const teacherName = s.classInfo?.Teacher 
                                    ? `${s.classInfo.Teacher.firstName} ${s.classInfo.Teacher.lastName}` 
                                    : (s.Class?.Teacher ? `${s.Class.Teacher.firstName} ${s.Class.Teacher.lastName}` : (s.Teacher ? `${s.Teacher.firstName} ${s.Teacher.lastName}` : "No Teacher"));

                                const displayId = s.studentId || s.id;

                                return (
                                    <tr key={displayId} className="hover:bg-slate-50/50 transition group">
                                        <td className="p-5">
                                            <span className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-xl font-black text-[11px] border border-blue-100">
                                                {displayId || "N/A"}
                                            </span>
                                        </td>

                                        <td className="p-5 flex items-center gap-4">
                                            <img src={s.photo ? `http://localhost:5000${s.photo}` : `https://ui-avatars.com/api/?name=${s.firstName}`} className="w-10 h-10 rounded-2xl object-cover border-2 border-white shadow-sm" alt="" />
                                            <div>
                                                <p className="font-black text-slate-800 leading-tight text-sm">{s.firstName} {s.lastName}</p>
                                                <p className="text-[10px] text-slate-400 font-bold">{s.email}</p>
                                            </div>
                                        </td>

                                        <td className="p-5">
                                            <p className="text-xs font-black text-slate-700">
                                                {parent ? `${parent.firstName} ${parent.lastName}` : (sID ? `ID: ${sID}` : "No Guardian")}
                                            </p>
                                        </td>

                                        <td className="p-5">
                                            <span className="text-[11px] font-black text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg">
                                                {className}
                                            </span>
                                        </td>

                                        <td className="p-5">
                                            <p className="text-xs font-bold text-slate-600">{s.phone || 'N/A'}</p>
                                        </td>

                                        <td className="p-5">
                                            <p className="text-xs font-black text-slate-700">{teacherName}</p>
                                        </td>

                                        <td className="p-5">
                                            <div className="flex flex-wrap gap-1 max-w-[150px]">
                                                {s.subjects && s.subjects.length > 0 ? (
                                                    s.subjects.map(sub => (
                                                        <span key={sub.id} className="text-[9px] font-black bg-blue-50 text-blue-600 px-2 py-0.5 rounded-md border border-blue-100">
                                                            {sub.subjectName || sub.name}
                                                        </span>
                                                    ))
                                                ) : (
                                                    <span className="text-[10px] text-slate-400 italic font-medium">No Subjects</span>
                                                )}
                                            </div>
                                        </td>

                                        <td className="p-5">
                                            <div className="flex flex-col gap-1">
                                                <span className="text-[9px] font-black text-slate-500 uppercase">{s.shift}</span>
                                                <span className="text-[9px] font-black text-slate-400 uppercase">{s.gender}</span>
                                            </div>
                                        </td>

                                        <td className="p-5">
                                            <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase ${s.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                                {s.status || 'Active'}
                                            </span>
                                        </td>

                                        <td className="p-5 flex justify-center gap-2">
                                            <button onClick={() => handleEdit(s)} className="p-2.5 bg-amber-50 text-amber-600 rounded-xl hover:bg-amber-600 hover:text-white transition" title="Edit Student"><Edit size={14}/></button>
                                            <button onClick={() => triggerViewModal(s)} className="p-2.5 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition" title="View Full Profile"><Eye size={14}/></button>
                                            <button onClick={() => triggerDeleteConfirmation(s)} className="p-2.5 bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition" title="Delete Student"><Trash2 size={14}/></button>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

    if (view === 'add') {
    return (
        <div className="p-8 bg-slate-50 min-h-screen">
            <div className="max-w-6xl mx-auto bg-white p-12 rounded-[50px] shadow-2xl border border-slate-100 relative overflow-hidden">
                <h3 className="text-2xl font-black mb-10 text-slate-800 italic uppercase border-b pb-4">
                    {isEditing ? "Update Student Details" : "New Student Registration"}
                </h3>
                
                <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
                    {/* 📐 Waxaan u baddelnay 3 Columns si uu sawirku geeska midig ugu guuro */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                        
                        {/* 📝 DHANKA BIDIX & DHEXDA: Dhammaan Sanduuqyada Foomka (Col span 2) */}
                        <div className="lg:col-span-2 space-y-6">
                            
                            {/* Khadka 1-aad: ID, First Name, Last Name */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Student ID Number</label>
                                    <input 
                                        required
                                        disabled={isEditing}
                                        type="text" 
                                        placeholder="Tusaale: STD-1001"
                                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-[20px] font-bold outline-none text-slate-700 text-sm shadow-sm placeholder:text-slate-300 disabled:opacity-50"
                                        value={formData.id} 
                                        onChange={(e) => setFormData({...formData, id: e.target.value})} 
                                    />
                                </div>
                                <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <FormInput label="First Name" value={formData.firstName} onChange={(v) => setFormData({...formData, firstName: v})} />
                                    <FormInput label="Last Name" value={formData.lastName} onChange={(v) => setFormData({...formData, lastName: v})} />
                                </div>
                            </div>

                            {/* Khadka 2-aad: Email, Phone */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormInput label="Email" type="email" value={formData.email} onChange={(v) => setFormData({...formData, email: v})} />
                                <FormInput label="Phone Number" value={formData.phone} onChange={(v) => setFormData({...formData, phone: v})} />
                            </div>

                            {/* Khadka 3-aad: Password, Date */}
                           {/* Khadka 3-aad: Password, Date */}
<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    <div className="space-y-2">
        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">
            {isEditing ? 'New Password (Ka tag haddii aadan beddelayn)' : 'Password'}
        </label>
        <input
            type="text"
            required={!isEditing}
            placeholder={isEditing ? 'Qor password cusub...' : 'Geli password-ka...'}
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-[20px] font-bold outline-none text-slate-700 text-sm shadow-sm placeholder:text-slate-300"
            value={formData.password || ''}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
        />
    </div>
    <FormInput
        label="Day of Registration"
        type="date"
        value={formData.dayofregistration}
        onChange={(v) => setFormData({ ...formData, dayofregistration: v })}
    />
</div>

                            {/* Khadka 4-aad: Gender, Shift, Class */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Gender</label>
                                    <select className="w-full p-4 bg-slate-50 border border-slate-200 rounded-[20px] font-bold outline-none text-slate-700 text-sm shadow-sm" value={formData.gender} onChange={(e) => setFormData({...formData, gender: e.target.value})}>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                    </select>
                                </div>

                                <div className="space-y-2">
    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Shift</label>
    <select 
        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-[20px] font-bold outline-none text-slate-700 text-sm shadow-sm" 
        value={formData.shift} 
        onChange={(e) => setFormData({...formData, shift: e.target.value})}
    >
        <option value="Morning">Morning (Subax)</option>
        <option value="Noon">Noon (Duhur)</option>
        <option value="Afternoon">Afternoon (Galab)</option>
        <option value="Evening">Evening (Habeen)</option>
    </select>
</div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Class (Dooro Class-ka)</label>
                                    <select required className="w-full p-4 bg-slate-50 border border-slate-200 rounded-[20px] font-bold outline-none text-slate-700 text-sm shadow-sm" value={formData.classId} onChange={(e) => setFormData({...formData, classId: e.target.value})}>
                                        <option value="">-- Dooro Class --</option>
                                        {classList.map(c => (
                                            <option key={c.id} value={String(c.id)}>{c.className || c.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Khadka 5-aad: Guardian, Address */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Guardian (Dooro Waalidka)</label>
                                    <select required className="w-full p-4 bg-slate-50 border border-slate-200 rounded-[20px] font-bold outline-none text-slate-700 text-sm shadow-sm" value={formData.parentId} onChange={(e) => setFormData({...formData, parentId: e.target.value})}>
                                        <option value="">-- Dooro Waalid --</option>
                                        {parentList.map(p => (
                                            <option key={p.id} value={String(p.id)}>{p.firstName} {p.lastName}</option>
                                        ))}
                                    </select>
                                </div>
                                <FormInput label="Address" value={formData.address} onChange={(v) => setFormData({...formData, address: v})} />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Status</label>
                                <select className="w-full p-4 bg-slate-50 border border-slate-200 rounded-[20px] font-bold outline-none text-slate-700 text-sm shadow-sm" value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})}>
                                    <option value="Active">Active</option>
                                    <option value="Inactive">Inactive</option>
                                </select>
                            </div>
                        </div>

                        {/* 📸 DHANKA MIDIG: Sanduuqa Sawirka oo Toos ah (Live Preview) */}
                        <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-[35px] p-8 bg-slate-50/50 sticky top-6">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Sawirka Ardayga</p>
                            
                            {/* Preview box */}
                            <div className="w-48 h-48 rounded-[30px] bg-white flex items-center justify-center border border-slate-200 shadow-sm overflow-hidden relative group">
                                {file ? (
                                    <img 
                                        src={URL.createObjectURL(file)} 
                                        alt="Student Preview" 
                                        className="w-full h-full object-cover"
                                    />
                                ) : isEditing && formData.photo ? (
                                    <img 
                                        src={`http://localhost:5000${formData.photo}`} 
                                        alt="Student Current" 
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="text-center text-slate-300 flex flex-col items-center gap-2">
                                        <Camera size={36} className="text-slate-200" />
                                        <span className="text-[11px] font-bold px-4">Sawir lama dooran Mamule</span>
                                    </div>
                                )}
                            </div>

                            {/* Batoonka doorashada sawirka */}
                            <input 
                                type="file" 
                                accept="image/*" 
                                onChange={(e) => setFile(e.target.files[0])} 
                                className="hidden" 
                                id="photo-upload" 
                            />
                            <label 
                                htmlFor="photo-upload" 
                                className="mt-6 px-6 py-3 bg-slate-800 text-white text-xs font-black uppercase tracking-wider rounded-xl cursor-pointer hover:bg-slate-700 shadow-md transition flex items-center gap-2"
                            >
                                <Camera size={14} /> {file || (isEditing && formData.photo) ? "Beddel Sawirka" : "Soo Geli Sawir"}
                            </label>
                            
                            {file && (
                                <button 
                                    type="button" 
                                    onClick={() => setFile(null)} 
                                    className="mt-2 text-[10px] text-red-500 font-black uppercase hover:underline"
                                >
                                    Tirtir Sawirka
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Maadooyinka Many-to-Many */}
                    <div className="bg-slate-50/50 p-6 rounded-[25px] border border-slate-100">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-4">U Xir Maadooyinka (Assign Subjects)</label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {allSubjects.map(sub => (
                                <label key={sub.id} className="flex items-center gap-3 bg-white p-3.5 rounded-xl border border-slate-100 shadow-sm cursor-pointer select-none">
                                    <input 
                                        type="checkbox" 
                                        className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                        checked={selectedSubjects.includes(sub.id)}
                                        onChange={(e) => handleSubjectCheckboxChange(sub.id, e.target.checked)}
                                    />
                                    <span className="text-xs font-black text-slate-700">{sub.subjectName || sub.name}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Buttons */}
                    <div className="flex gap-4 pt-4">
                        <button type="button" onClick={() => setView('list')} className="flex-1 py-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-[22px] font-black text-xs uppercase tracking-widest transition">
                            Cancel
                        </button>
                        <button type="submit" disabled={loading} className="flex-1 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-[22px] font-black text-xs uppercase tracking-widest transition flex items-center justify-center gap-3 shadow-lg shadow-blue-100">
                            {loading ? <Loader2 className="animate-spin" size={16} /> : <><Save size={16} /> {isEditing ? "Update Student" : "Save Student"}</>}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

    if (view === 'success') {
        return (
            <div className="p-8 bg-slate-50 min-h-screen flex items-center justify-center">
                <div className="bg-white p-12 rounded-[40px] shadow-2xl border border-slate-100 max-w-md w-full text-center space-y-6">
                    <div className="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto border border-green-100 animate-bounce">
                        <CheckCircle size={40} />
                    </div>
                    <h3 className="text-2xl font-black italic uppercase text-slate-800">Mamule!</h3>
                    <p className="text-sm font-bold text-slate-500 leading-relaxed">
                        Xogta ardayga waa la kaydiyey Mamule, nidaamka database-kana si sax ah ayay u gashay!
                    </p>
                    <button onClick={() => setView('list')} className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition shadow-lg shadow-blue-100">
                        Dib ugu laabo liiska ardayda
                    </button>
                </div>
            </div>
        );
    }
};

// Helper Custom Component loogu talagalay Foomka
const FormInput = ({ label, type = "text", value, onChange }) => (
    <div className="space-y-2 w-full">
        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">{label}</label>
        <input 
            type={type} 
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-[20px] font-bold outline-none text-slate-700 text-sm shadow-sm" 
            value={value || ''} 
            onChange={(e) => onChange(e.target.value)} 
        />
    </div>
);

export default Students;