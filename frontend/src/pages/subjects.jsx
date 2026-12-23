import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Edit, Trash2, BookOpen } from 'lucide-react';

const Subjects = () => {
    // 1. State-ka Maadooyinka iyo Foomka xogta
    const [subjects, setSubjects] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState('');
    
    const [formData, setFormData] = useState({
        subjectName: '',
        subjectCode: '',
        subjectType: 'Core' 
    });

    // 2. Soo jiidashada maadooyinka jira (Fetch Subjects)
    const fetchSubjects = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/subjects');
            const data = Array.isArray(res.data) ? res.data : (res.data.subjects || []);
            setSubjects(data);
        } catch (error) {
            console.error("Maadooyinka waa la keeni waayey sxb:", error);
        }
    };

    useEffect(() => {
        fetchSubjects();
    }, []);

    // 3. Kaydinta iyo Cusboonaysiinta (Submit Form)
    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        // 🔄 SXB HALKAN FIIRI: Payload-ka waxaan ku wada ragnay dhamaan magacyada si uusan backend-ku marnaba 'Core' isaga qaadan!
        const payload = {
            subjectName: formData.subjectName,
            name: formData.subjectName,        
            subjectCode: formData.subjectCode,
            code: formData.subjectCode,        
            subjectType: formData.subjectType, 
            type: formData.subjectType,        
            category: formData.subjectType,    
            status: formData.subjectType       
        };

        try {
            if (editingId) {
                // UPDATE (PUT)
                const res = await axios.put(`http://localhost:5000/api/subjects/${editingId}`, payload);
                
                // 🚀 SXB FIX: State-ka marka la cusboonaysiinayo, dhammaan magacyada suurtogalka ah ku baddel waxa foomka ku jira
                setSubjects((prev) =>
                    prev.map((s) => (s._id === editingId || s.id === editingId 
                        ? { 
                            ...s, 
                            ...formData,
                            subjectType: formData.subjectType,
                            type: formData.subjectType,
                            category: formData.subjectType,
                            status: formData.subjectType
                          } 
                        : s))
                );
                setMessage(res.data.message || "Maadada waa la cusboonaysiiyay sxb! 🎉");
                setEditingId(null);
            } else {
                // CREATE (POST)
                const res = await axios.post('http://localhost:5000/api/subjects', payload);
                setMessage(res.data.message || "Maadada guul ayay ku dhammaatay! 🎉");
            }
            
            setFormData({ subjectName: '', subjectCode: '', subjectType: 'Core' });
            fetchSubjects();
        } catch (error) {
            console.error("Qalad baa dhacay marka maadada la kaydinayey:", error);
            setMessage(error.response?.data?.message || "Cilad ayaa dhacday sxb!");
        }
    };

    // 4. Tirtirista Maadada (Delete Subject)
    const deleteSubject = async (id) => {
        if (window.confirm("Sxb, ma hubtaa inaad rabto inaad tirtirto maadadaan?")) {
            try {
                const res = await axios.delete(`http://localhost:5000/api/subjects/${id}`);
                setMessage(res.data.message || "Maadada waa la tirtiray sxb!");
                setSubjects((prev) => prev.filter((s) => (s._id !== id && s.id !== id)));
            } catch (error) {
                console.error("Cilad tirtirista maadada sxb:", error);
                setMessage("Maadada lama tirtiri karo hadda sxb!");
            }
        }
    };

    return (
        <div className="p-8 bg-slate-50 min-h-screen">
            {/* Title-ka Sare */}
            <div className="mb-8">
                <h2 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
                    <BookOpen className="text-amber-500" size={28} /> Maamulka Maadooyinka
                </h2>
                <p className="text-sm text-slate-500">Abuur, wax ka baddel ama tirtir maadooyinka dugsiga laga dhigo sxb.</p>
            </div>

            {/* Fariimaha Guusha ama Qaladka */}
            {message && (
                <div className={`p-4 mb-6 rounded-xl font-bold text-sm border ${
                    message.includes('guul') || message.includes('Guul') || message.includes('cusboonaysiiyay')
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                        : 'bg-red-50 text-red-700 border-red-200'
                }`}>
                    {message}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* ================= QAYBTA FOOMKA (FORM SECTION) ================= */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60 h-fit">
                    <h3 className="font-black text-sm uppercase tracking-wider mb-5 text-slate-500">
                        {editingId ? "🔄 Cusboonaysii Maadada" : "✨ Abuur Maado Cusub"}
                    </h3>
                    
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* 1. Magaca Maadada */}
                        <div>
                            <label className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-2">Magaca Maadada</label>
                            <input 
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition font-semibold text-slate-700" 
                                type="text" 
                                placeholder="Tusaale: Mathematics" 
                                value={formData.subjectName} 
                                onChange={(e) => setFormData({...formData, subjectName: e.target.value})} 
                                required 
                            />
                        </div>

                        {/* 2. Code-ka Maadada */}
                        <div>
                            <label className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-2">Code-ka Maadada</label>
                            <input 
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition font-semibold text-slate-700" 
                                type="text" 
                                placeholder="Tusaale: MATH-101" 
                                value={formData.subjectCode} 
                                onChange={(e) => setFormData({...formData, subjectCode: e.target.value})} 
                                required 
                            />
                        </div>

                        {/* 3. Nooca Maadada (Core / Elective) */}
                        <div>
                            <label className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-2">Nooca Maadada</label>
                            <select 
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition font-semibold text-slate-700 cursor-pointer" 
                                value={formData.subjectType} 
                                onChange={(e) => setFormData({...formData, subjectType: e.target.value})}
                                required
                            >
                                <option value="Core">📚 Qasab (Core)</option>
                                <option value="Elective">🎨 Doorasho (Elective)</option>
                            </select>
                        </div>

                        {/* Badamada Action-ka */}
                        <div className="pt-2 space-y-2">
                            <button type="submit" className="w-full bg-amber-500 text-white p-3.5 rounded-xl font-bold hover:bg-amber-600 active:scale-[0.99] transition shadow-md shadow-amber-500/10">
                                {editingId ? "Cusboonaysii Maadada" : "Save Maadada"}
                            </button>
                            
                            {editingId && (
                                <button 
                                    type="button"
                                    onClick={() => {
                                        setEditingId(null);
                                        setFormData({ subjectName: '', subjectCode: '', subjectType: 'Core' });
                                    }} 
                                    className="w-full bg-slate-100 text-slate-500 p-3 rounded-xl font-bold hover:bg-slate-200 transition"
                                >
                                    Jooji Beddelidda
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                {/* ================= QAYBTA SHAXDA (LIST SECTION) ================= */}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200/60 overflow-hidden">
                    <div className="p-5 border-b border-slate-100">
                        <h3 className="font-black text-sm uppercase tracking-wider text-slate-500">Liiska Maadooyinka Diiwángashan</h3>
                    </div>
                    
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-slate-50 border-b border-slate-100 text-slate-400 uppercase text-[11px] font-black tracking-wider">
                                <tr>
                                    <th className="p-4 pl-6">ID</th>
                                    <th className="p-4">Magaca Maadada</th>
                                    <th className="p-4">Code-ka</th>
                                    <th className="p-4">Nooca (Type)</th>
                                    <th className="p-4 text-center pr-6">Maareynta</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {subjects.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="p-8 text-center font-semibold text-slate-400">
                                            Wali wax maado ah lama diwaangelin sxb!
                                        </td>
                                    </tr>
                                ) : (
                                    subjects.map((s, index) => (
                                        <tr key={s._id || s.id || index} className="hover:bg-slate-50/70 transition group">
                                            <td className="p-4 pl-6 text-slate-400 font-medium text-sm">
                                                {index + 1}
                                            </td>
                                            <td className="p-4 font-bold text-slate-700 text-sm group-hover:text-amber-600 transition">
                                                {s.subjectName || s.name}
                                            </td>
                                            <td className="p-4">
                                                <span className="px-2.5 py-1 bg-slate-100 rounded-lg text-xs font-mono font-bold text-slate-600 border border-slate-200/40">
                                                    {s.subjectCode || s.code}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                {(() => {
                                                    const currentType = s.subjectType || s.type || s.category || 'Core';
                                                    const isElective = currentType.toLowerCase() === 'elective' || currentType.toLowerCase() === 'doorasho';
                                                    
                                                    return (
                                                        <span className={`px-3 py-1 rounded-full text-xs font-black border ${
                                                            isElective 
                                                                ? 'bg-blue-50 text-blue-600 border-blue-100' 
                                                                : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                                                        }`}>
                                                            {isElective ? '🎨 Doorasho (Elective)' : '📚 Qasab (Core)'}
                                                        </span>
                                                    );
                                                })()}
                                            </td>
                                            <td className="p-4 pr-6">
                                                <div className="flex justify-center items-center gap-2">
                                                    <button 
                                                        onClick={() => { 
                                                            const actualType = s.subjectType || s.type || s.category || 'Core';
                                                            setEditingId(s._id || s.id); 
                                                            setFormData({
                                                                subjectName: s.subjectName || s.name || '',
                                                                subjectCode: s.subjectCode || s.code || '',
                                                                // 🚀 SXB FIX: Halkan waxaa lagu hubiyay dhamaan magacyada si uusan foomka Edit-ku 'Core' qasab ugu dhigin!
                                                                subjectType: actualType
                                                            }); 
                                                        }} 
                                                        className="flex items-center gap-1 px-2.5 py-1.5 bg-amber-50 text-amber-700 hover:bg-amber-100 rounded-lg font-bold text-xs transition duration-200 border border-amber-200/40"
                                                        title="Wax ka baddel"
                                                    >
                                                        <Edit size={13} />
                                                        <span>Edit</span>
                                                    </button>
                                                    <button 
                                                        onClick={() => deleteSubject(s._id || s.id)} 
                                                        className="flex items-center gap-1 px-2.5 py-1.5 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg font-bold text-xs transition duration-200 border border-red-200/40"
                                                        title="Tirtir"
                                                    >
                                                        <Trash2 size={13} />
                                                        <span>Tirtir</span>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Subjects;