import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { School, Edit, Trash2 } from 'lucide-react';

const Classes = () => {
    const [classes, setClasses] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const navigate = useNavigate();
    
    // 🚀 SXB FIX 1: Halkan waxaa laga saaray 'Morning' si ay meeshu firaaqo (maran) u noqoto!
    const [formData, setFormData] = useState({ className: '', section: '', shift: '' });

    useEffect(() => {
        if (!localStorage.getItem('token')) { navigate('/'); } 
        else { fetchClasses(); }
    }, [navigate]);

    const fetchClasses = async () => {
        const res = await axios.get('http://localhost:5000/api/classes');
        setClasses(res.data);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                // ================= 🔄 REER UPDATE (PUT) =================
                const response = await axios.put(`http://localhost:5000/api/classes/${editingId}`, formData);
                alert(response.data.message || "Fasalka waa la cusboonaysiiyay!");

                setClasses((prevClasses) =>
                    prevClasses.map((c) => (c.id === editingId ? { ...c, ...formData } : c))
                );
                
                setEditingId(null);
            } else {
                // ================= ✨ REER ABUUR CUSUB (POST) =================
                const response = await axios.post('http://localhost:5000/api/classes', formData);
                alert(response.data.message || "Fasalka waa la abuuray!");

                if (response.data.newClass) {
                    setClasses((prevClasses) => [...prevClasses, response.data.newClass]);
                }
            }

            // 🚀 SXB FIX 2: Halkan waxaa lagu saxay nadiifinta foomka si uu mar kasta firaaqo u noqdo!
            setFormData({
                className: '',
                section: '',
                shift: ''
            });

        } catch (error) {
            console.error("Cilada foomka fasalka sxb:", error.response?.data);
            alert(error.response?.data?.message || "Cilad ayaa dhacday sxb!");
        }
    };

    const deleteClass = async (id) => {
        if (window.confirm("Ma hubtaa?")) {
            await axios.delete(`http://localhost:5000/api/classes/${id}`);
            fetchClasses();
        }
    };

    return (
        <div className="p-8 bg-slate-50 min-h-screen">
            {/* Title-ka Sare */}
            <div className="mb-8">
                <h2 className="text-2xl font-black text-slate-800 tracking-tight">Maamulka Fasallada</h2>
                <p className="text-sm text-slate-500">Abuur, wax ka baddel ama tirtir fasallada dugsiga.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* ================= QAYBTA FOOMKA (FORM SECTION) ================= */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60 h-fit">
                    <h3 className="font-black text-sm uppercase tracking-wider mb-5 text-slate-500">
                        {editingId ? "🔄 Cusboonaysii Fasalka" : "✨ Abuur Fasal Cusub"}
                    </h3>
                    
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* 1. Magaca Fasalka */}
                        <div>
                            <label className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-2">Magaca Fasalka</label>
                            <input 
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition font-semibold text-slate-700" 
                                type="text" 
                                placeholder="Tusaale: Grade 10" 
                                value={formData.className || ''} 
                                onChange={(e) => setFormData({...formData, className: e.target.value})} 
                                required 
                            />
                        </div>

                        {/* 2. Qaybta Fasalka (Section) */}
                        <div>
                            <label className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-2">Qaybta (Section)</label>
                            <input 
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition font-semibold text-slate-700" 
                                type="text" 
                                placeholder="Tusaale: A ama B" 
                                value={formData.section || ''} 
                                onChange={(e) => setFormData({...formData, section: e.target.value})} 
                                required 
                            />
                        </div>

                        {/* 3. Shift-ka (Subax / Galab) */}
                        <div>
                            <label className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-2">Waqtiga (Shift)</label>
                            <select 
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition font-semibold text-slate-700 cursor-pointer" 
                                value={formData.shift || ''} 
                                onChange={(e) => setFormData({...formData, shift: e.target.value})}
                                required
                            >
                                <option value="">-- Dooro Shift --</option>
                                <option value="Morning">Subax (Morning)</option>
                                <option value="Noon">Duhur (Noon)</option>
                                <option value="Afternoon">Galab (Afternoon)</option>
                                <option value="Evening">Habeen (Evening)</option>
                            </select>
                        </div>

                        {/* Badamada Action-ka foomka */}
                        <div className="pt-2 space-y-2">
                            <button type="submit" className="w-full bg-amber-500 text-white p-3.5 rounded-xl font-bold hover:bg-amber-600 active:scale-[0.99] transition shadow-md shadow-amber-500/10">
                                {editingId ? "Cusboonaysii Fasalka" : "Abuur Fasal"}
                            </button>
                            
                            {editingId && (
                                <button 
                                    type="button"
                                    onClick={() => {
                                        setEditingId(null);
                                        setFormData({ className: '', section: '', shift: '' });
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
                        <h3 className="font-black text-sm uppercase tracking-wider text-slate-500">Liiska Fasallada Diiwángashan</h3>
                    </div>
                    
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-slate-50 border-b border-slate-100 text-slate-400 uppercase text-[11px] font-black tracking-wider">
                                <tr>
                                    <th className="p-4 pl-6">Magaca Fasalka</th>
                                    <th className="p-4">Qaybta (Section)</th>
                                    <th className="p-4">Waqtiga (Shift)</th>
                                    <th className="p-4 text-center pr-6">Maareynta</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {classes.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="p-8 text-center font-semibold text-slate-400">
                                            Wali wax fasal ah lama diwaangelin sxb!
                                        </td>
                                    </tr>
                                ) : (
                                    classes.map(c => (
                                        <tr key={c.id} className="hover:bg-slate-50/70 transition group">
                                            <td className="p-4 pl-6 font-bold text-slate-700 text-sm group-hover:text-amber-600 transition">
                                                {c.className}
                                            </td>
                                            <td className="p-4">
                                                <span className="px-2.5 py-1 bg-slate-100 rounded-lg text-xs font-bold text-slate-600 border border-slate-200/40">
                                                    Section: {c.section || 'N/A'}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <span className={`px-3 py-1.5 rounded-full text-xs font-black border flex items-center gap-1.5 w-fit ${
                                                    c.shift === 'Morning' ? 'bg-sky-50 text-sky-600 border-sky-100' :
                                                    c.shift === 'Noon' ? 'bg-amber-50 text-amber-700 border-amber-200/70' :
                                                    c.shift === 'Afternoon' ? 'bg-orange-50 text-orange-600 border-orange-100' :
                                                    'bg-indigo-950 text-indigo-200 border-indigo-900'
                                                }`}>
                                                    {c.shift === 'Morning' && (
                                                        <>🌅 <span className="font-bold text-[11px]">Subax (Morning)</span></>
                                                    )}
                                                    {c.shift === 'Noon' && (
                                                        <>☀️ <span className="font-bold text-[11px]">Duhur (Noon)</span></>
                                                    )}
                                                    {c.shift === 'Afternoon' && (
                                                        <>🌇 <span className="font-bold text-[11px]">Galab (Afternoon)</span></>
                                                    )}
                                                    {(c.shift === 'Evening' || c.shift === 'Night') && (
                                                        <>🌙 <span className="font-bold text-[11px]">Habeen (Night)</span></>
                                                    )}
                                                </span>
                                            </td>
                                            <td className="p-4 pr-6">
                                                <div className="flex justify-center items-center gap-2">
                                                    <button 
                                                        onClick={() => { setEditingId(c.id); setFormData(c); }} 
                                                        className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition duration-200"
                                                        title="Wax ka baddel"
                                                    >
                                                        <Edit size={16} />
                                                    </button>
                                                    <button 
                                                        onClick={() => deleteClass(c.id)} 
                                                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition duration-200"
                                                        title="Tirtir"
                                                    >
                                                        <Trash2 size={16} />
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

export default Classes;