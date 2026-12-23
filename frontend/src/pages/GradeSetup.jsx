import React, { useState, useEffect } from 'react';
import { Pencil, Trash2, Award, CheckCircle, AlertTriangle, X } from 'lucide-react';

const GradeSetup = () => {
  const [grades, setGrades] = useState([]);
  const [formData, setFormData] = useState({
    gradeName: '',
    minPercentage: '',
    maxPercentage: '',
    remarks: ''
  });
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [gradeToDelete, setGradeToDelete] = useState(null);

  useEffect(() => {
    fetchGrades();
  }, []);

  const fetchGrades = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/grades');
      const data = await response.json();
      setGrades(Array.isArray(data) ? data : (data.data || []));
    } catch (error) {
      console.error('Cilad grades:', error);
      setGrades([]);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const url = editingId 
        ? `http://localhost:5000/api/grades/${editingId}`
        : 'http://localhost:5000/api/grades';

      const method = editingId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const responseData = await response.json();

      if (response.ok) {
        setMessage({ 
          text: editingId ? 'Darajada waa la cusbooneysiiyay!' : 'Darajada si guul ah ayaa loo diiwaan geliyay!', 
          type: 'success' 
        });
        setFormData({ gradeName: '', minPercentage: '', maxPercentage: '', remarks: '' });
        setEditingId(null);
        fetchGrades();
        setTimeout(() => setMessage(null), 3000);
      } else {
        setMessage({ text: `Cilad: ${responseData.message || 'Fadlan hubi xogta'}`, type: 'error' });
      }
    } catch (error) {
      setMessage({ text: 'Cilad dhanka server-ka ah ayaa dhacday.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (grade) => {
    setFormData({
      gradeName: grade.gradeName || grade.name || '',
      minPercentage: grade.minPercentage || '',
      maxPercentage: grade.maxPercentage || '',
      remarks: grade.remarks || ''
    });
    setEditingId(grade.id || grade._id);
  };

  const confirmDelete = (grade) => {
    setGradeToDelete(grade);
    setDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (!gradeToDelete) return;
    const targetId = gradeToDelete.id || gradeToDelete._id;

    try {
      const response = await fetch(`http://localhost:5000/api/grades/${targetId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setMessage({ text: 'Darajada waa la tirtiray!', type: 'success' });
        fetchGrades();
        setTimeout(() => setMessage(null), 3000);
      } else {
        setMessage({ text: 'Cilad ayaa ka dhacday tirtiridda.', type: 'error' });
      }
    } catch (error) {
      console.error('Cilad tirtirid:', error);
    } finally {
      setDeleteModalOpen(false);
      setGradeToDelete(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100/70 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header Section */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shadow-inner">
              <Award size={26} />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-extrabold text-slate-800 tracking-tight">Hagaajinta Darajooyinka (Grade Setup)</h1>
              <p className="text-slate-500 text-xs md:text-sm mt-0.5">Dejinta xadka boqolkiiba iyo darajooyinka ardayda (A, B, C, iwm)</p>
            </div>
          </div>
          <div className="bg-indigo-50/80 border border-indigo-100 px-4 py-2 rounded-2xl text-indigo-700 text-xs font-bold shadow-sm">
            Wadarta Darajooyinka: {grades.length}
          </div>
        </div>

        {/* Message Alert */}
        {message && (
          <div className={`p-4 rounded-2xl border font-medium text-sm shadow-sm transition-all ${
            message.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}>
            {message.text}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Form Card */}
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80 h-fit">
            <h2 className="text-base font-bold text-slate-800 mb-4 pb-3 border-b border-slate-100">
              {editingId ? 'Cusbooneysii Darajada' : 'Geli Darajo Cusub'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">Magaca Darajada (Grade)</label>
                <input 
                  type="text" 
                  name="gradeName" 
                  placeholder="Tusaale: A, B, C..." 
                  value={formData.gradeName} 
                  onChange={handleChange} 
                  required
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">Min % (Ugu Hooseysa)</label>
                  <input 
                    type="number" 
                    name="minPercentage" 
                    placeholder="Tusaale: 80" 
                    value={formData.minPercentage} 
                    onChange={handleChange} 
                    required
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">Max % (Ugu Sarreysa)</label>
                  <input 
                    type="number" 
                    name="maxPercentage" 
                    placeholder="Tusaale: 100" 
                    value={formData.maxPercentage} 
                    onChange={handleChange} 
                    required
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">Faahfaahin / Remarks</label>
                <input 
                  type="text" 
                  name="remarks" 
                  placeholder="Tusaale: Excellent / Very Good" 
                  value={formData.remarks} 
                  onChange={handleChange} 
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button 
                  type="submit" 
                  disabled={loading}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-semibold py-3 px-4 rounded-2xl text-sm shadow-md shadow-indigo-500/20 transition disabled:opacity-50"
                >
                  {loading ? 'Keydinayaa...' : editingId ? 'Cusbooneysii' : 'Keydi Darajada'}
                </button>
                {editingId && (
                  <button 
                    type="button" 
                    onClick={() => { setEditingId(null); setFormData({ gradeName: '', minPercentage: '', maxPercentage: '', remarks: '' }); }} 
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3 px-4 rounded-2xl text-sm transition"
                  >
                    Kansal
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Table Card */}
          <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden flex flex-col">
            <div className="p-6 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-800">Liiska Shuruucda Darajooyinka</h2>
            </div>
            
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-100 text-[11px] uppercase tracking-wider font-bold text-slate-500">
                    <th className="px-5 py-4">Grade-ka</th>
                    <th className="px-5 py-4">Min Percentage</th>
                    <th className="px-5 py-4">Max Percentage</th>
                    <th className="px-5 py-4">Remarks</th>
                    <th className="px-5 py-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                  {grades.map((g, index) => (
                    <tr key={g.id || g._id || index} className="hover:bg-slate-50/60 transition">
                      <td className="px-5 py-4">
                        <span className="px-3 py-1 rounded-xl text-xs font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-100">
                          {g.gradeName || g.name}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-mono font-bold text-slate-800">{g.minPercentage}%</td>
                      <td className="px-5 py-4 font-mono font-bold text-slate-800">{g.maxPercentage}%</td>
                      <td className="px-5 py-4 text-slate-600 font-medium">{g.remarks || '-'}</td>
                      <td className="px-5 py-4 text-center">
                        <div className="flex items-center justify-center space-x-1">
                          <button onClick={() => handleEdit(g)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-xl transition" title="Wax ka beddel">
                            <Pencil size={17} />
                          </button>
                          <button onClick={() => confirmDelete(g)} className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition" title="Tirtir">
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {grades.length === 0 && (
                    <tr>
                      <td colSpan="5" className="px-6 py-12 text-center text-slate-400 font-medium">
                        Lama helin wax darajooyin ah oo la diiwaan geliyay.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-md w-full p-6 space-y-5">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 shrink-0">
                <AlertTriangle size={24} />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-800">Ma hubtaa in aad tirtiraysid darajadan?</h3>
                <p className="text-xs text-slate-500 mt-0.5">Xogtan haddii la tirtiro dib dambe looma soo celin karo.</p>
              </div>
            </div>

            <div className="flex space-x-3 pt-2">
              <button 
                type="button" 
                onClick={() => setDeleteModalOpen(false)} 
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2.5 px-4 rounded-2xl text-sm transition"
              >
                Kansal
              </button>
              <button 
                type="button" 
                onClick={handleDelete} 
                className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-semibold py-2.5 px-4 rounded-2xl text-sm transition shadow-sm"
              >
                Haa, Tirtir
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default GradeSetup;