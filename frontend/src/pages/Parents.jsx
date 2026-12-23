import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Search, UserPlus, Edit, Trash2, Phone, Briefcase } from 'lucide-react';

const Parents = () => {
    const [parents, setParents] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ 
        firstName: '', lastName: '', phone: '', occupation: '', email: '', address: '' 
    });

    useEffect(() => {
        if (!localStorage.getItem('token')) { navigate('/'); } 
        else { fetchParents(); }
    }, [navigate]);

    const fetchParents = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/parents');
            setParents(res.data);
        } catch (err) { console.error("Cilad waalidiinta:", err); }
    };

    const filteredParents = parents.filter(p => 
        p.firstName.toLowerCase().includes(searchTerm.toLowerCase()) || 
        p.phone.includes(searchTerm)
    );

    const handleSubmit = async (e) => {
    e.preventDefault();
    try {
        if (editingId) {
            // 1. Haddii uu jiro editingId, waa UPDATE (PUT)
            await axios.put(`http://localhost:5000/api/parents/${editingId}`, formData);
            alert("Xogta waalidka waa la cusboonaysiiyay!");
        } else {
            // 2. Haddii uusan jirin, waa DIIWAANGELIN (POST)
            const parentID = "PRN-" + Math.floor(1000 + Math.random() * 9000);
            await axios.post('http://localhost:5000/api/parents', { ...formData, parentID });
            alert("Waalidka waa la diiwaangeliyay!");
        }

        // Tallaabooyinka muhiimka ah ee shaqada dhammaystira:
        setEditingId(null); // Dib u soo celi xaaladda caadiga ah
        setFormData({ firstName: '', lastName: '', phone: '', occupation: '', email: '', address: '' }); // Nadiifi Form-ka
        fetchParents(); // Dib u soo aqri liiska si uu isbeddelku u muuqdo
    } catch (err) {
        alert("Cilad ayaa dhacday!");
    }
};

    const deleteParent = async (id) => {
        if (window.confirm("Ma hubtaa inaad tirtirto waalidkan?")) {
            await axios.delete(`http://localhost:5000/api/parents/${id}`);
            fetchParents();
        }
    };

    return (
        <div className="p-8 bg-slate-50 min-h-screen">
            <header className="mb-8">
                <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Parent Registration</h2>
                <p className="text-slate-500">Maamulka iyo diiwaangelinta waalidiinta.</p>
            </header>

            {/* FORM SECTION */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 mb-8">
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-400 uppercase ml-1">First Name</label>
                        <input className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition" type="text" value={formData.firstName} onChange={(e) => setFormData({...formData, firstName: e.target.value})} required />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-400 uppercase ml-1">Last Name</label>
                        <input className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition" type="text" value={formData.lastName} onChange={(e) => setFormData({...formData, lastName: e.target.value})} required />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-400 uppercase ml-1">Phone Number</label>
                        <input className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition" type="text" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} required />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-400 uppercase ml-1">Occupation (Shaqada)</label>
                        <input className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition" type="text" value={formData.occupation} onChange={(e) => setFormData({...formData, occupation: e.target.value})} />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-400 uppercase ml-1">Email Address</label>
                        <input className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition" type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
                    </div>
                    <div className="flex items-end">
                        <button type="submit" className="w-full bg-blue-600 text-white p-4 rounded-2xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-200 flex items-center justify-center gap-2">
                            <UserPlus size={20} /> {editingId ? "Update Parent" : "Register Parent"}
                        </button>
                    </div>
                </form>
            </div>

            {/* TABLE SECTION */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center gap-3">
                    <Search size={20} className="text-slate-400" />
                    <input type="text" placeholder="Raadi waalid magac ama taleefan..." className="bg-transparent outline-none w-full text-slate-700 font-medium" onChange={(e) => setSearchTerm(e.target.value)} />
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 text-slate-400 uppercase text-[10px] font-black tracking-widest">
                            <tr>
                                <th className="p-5">Parent ID</th>
                                <th className="p-5">Full Name</th>
                                <th className="p-5">Contact</th>
                                <th className="p-5">Occupation</th>
                                <th className="p-5 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredParents.map(p => (
                                <tr key={p.id} className="hover:bg-slate-50/50 transition group">
                                    <td className="p-5 font-bold text-blue-600">{p.parentID}</td>
                                    <td className="p-5 text-slate-700 font-semibold">{p.firstName} {p.lastName}</td>
                                    <td className="p-5">
                                        <div className="flex flex-col">
                                            <span className="text-sm font-bold text-slate-700 flex items-center gap-1"><Phone size={12}/> {p.phone}</span>
                                            <span className="text-xs text-slate-400">{p.email}</span>
                                        </div>
                                    </td>
                                    <td className="p-5">
                                        <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold border border-blue-100">{p.occupation}</span>
                                    </td>
                                    <td className="p-5 flex justify-center gap-2">
                                        <button onClick={() => { setEditingId(p.id); setFormData(p); }} className="p-2 text-amber-500 hover:bg-amber-50 rounded-xl transition"><Edit size={18} /></button>
                                        <button onClick={() => deleteParent(p.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition"><Trash2 size={18} /></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Parents;