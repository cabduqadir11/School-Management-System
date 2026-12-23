import React, { useState, useEffect } from 'react';
// Waxaynu isticmaaleynaa Lucide React Icons (Haddii aysan kuu rakibnayn, run: npm install lucide-react)
import { Pencil, Trash2, AlertTriangle, X } from 'lucide-react';

const ExamRooms = () => {
  const [rooms, setRooms] = useState([]);
  const [formData, setFormData] = useState({
    roomName: '',
    capacity: '',
    buildingBlock: '',
    status: 'Available'
  });
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  // State-ka lagu maamulo Modal-ka Delete-ka
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedRoomToDelete, setSelectedRoomToDelete] = useState(null);

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/exam-rooms');
      const data = await response.json();
      setRooms(data);
    } catch (error) {
      console.error('Cilad ayaa dhacday soo kaxaynta qolalka:', error);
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
        ? `http://localhost:5000/api/exam-rooms/${editingId}`
        : 'http://localhost:5000/api/exam-rooms';
      
      const method = editingId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        setMessage({ text: editingId ? 'Qolka waa la cusbooneysiiyay!' : 'Qol cusub waa la abuuray!', type: 'success' });
        setFormData({ roomName: '', capacity: '', buildingBlock: '', status: 'Available' });
        setEditingId(null);
        fetchRooms();
        setTimeout(() => setMessage(null), 3000);
      } else {
        const errorData = await response.json();
        setMessage({ text: `Cilad: ${errorData.message}`, type: 'error' });
      }
    } catch (error) {
      setMessage({ text: 'Cilad dhanka server-ka ah ayaa dhacday.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (room) => {
    setFormData({
      roomName: room.roomName,
      capacity: room.capacity,
      buildingBlock: room.buildingBlock || '',
      status: room.status
    });
    setEditingId(room.id);
  };

  // Marka badhanka delete la taabo, fur modal-ka oo kaydi qolka
  const openDeleteConfirmation = (room) => {
    setSelectedRoomToDelete(room);
    setIsDeleteModalOpen(true);
  };

  // Marka maamuluhu xaqiijiyo Delete-ka dhabta ah
  const confirmDelete = async () => {
    if (!selectedRoomToDelete) return;
    
    try {
      const response = await fetch(`http://localhost:5000/api/exam-rooms/${selectedRoomToDelete.id}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        setMessage({ text: 'Qolka waa la tiray si guul ah!', type: 'success' });
        fetchRooms();
        setTimeout(() => setMessage(null), 3000);
      } else {
        setMessage({ text: 'Waa ku dhacday cilad tirida qolka.', type: 'error' });
      }
    } catch (error) {
      console.error('Cilad dhanka tirida ah:', error);
    } finally {
      setIsDeleteModalOpen(false);
      setSelectedRoomToDelete(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Available':
        return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">Available</span>;
      case 'Full':
        return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800 border border-amber-200">Full</span>;
      case 'Maintenance':
        return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-rose-100 text-rose-800 border border-rose-200">Maintenance</span>;
      default:
        return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-slate-100 text-slate-800">{status}</span>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10 relative">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header Section */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Maamulka Qolalka Imtixaanka</h1>
            <p className="text-slate-500 text-sm mt-1">Halkan ka maamul oo ku dhuux dhammaan qolalka imtixaanka ka dhacayo.</p>
          </div>
          <div className="bg-indigo-50 px-4 py-2 rounded-xl border border-indigo-100 text-indigo-700 text-sm font-semibold">
            Wadarta Qolalka: {rooms.length}
          </div>
        </div>

        {/* Message Alert */}
        {message && (
          <div className={`p-4 rounded-xl border font-medium text-sm transition-all duration-300 ${
            message.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}>
            {message.text}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Form Section */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 h-fit">
            <h2 className="text-lg font-bold text-slate-800 mb-4 pb-2 border-b border-slate-100">
              {editingId ? 'Cusbooneysii Qolka' : 'Diiwaangeli Qol Cusub'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Magaca Qolka</label>
                <input 
                  type="text" 
                  name="roomName" 
                  placeholder="Tusaale: Room 101 ama Hall A" 
                  value={formData.roomName} 
                  onChange={handleChange} 
                  required 
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm text-slate-800 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Tirada Ardayda (Capacity)</label>
                <input 
                  type="number" 
                  name="capacity" 
                  placeholder="Tusaale: 40" 
                  value={formData.capacity} 
                  onChange={handleChange} 
                  required 
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm text-slate-800 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Dhismaha / Block (Optional)</label>
                <input 
                  type="text" 
                  name="buildingBlock" 
                  placeholder="Tusaale: Block A" 
                  value={formData.buildingBlock} 
                  onChange={handleChange} 
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm text-slate-800 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Xaalada Qolka (Status)</label>
                <select 
                  name="status" 
                  value={formData.status} 
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm text-slate-800 bg-white transition-all"
                >
                  <option value="Available">Available (Bannaan)</option>
                  <option value="Full">Full (Wuu Buuxaa)</option>
                  <option value="Maintenance">Maintenance (Dayactir)</option>
                </select>
              </div>

              <div className="pt-2 flex gap-3">
                <button 
                  type="submit" 
                  disabled={loading}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 px-4 rounded-xl shadow-sm transition-all text-sm disabled:opacity-50"
                >
                  {loading ? 'Keydinayaa...' : editingId ? 'Cusbooneysii' : 'Keydi Qolka'}
                </button>
                
                {editingId && (
                  <button 
                    type="button" 
                    onClick={() => { 
                      setEditingId(null); 
                      setFormData({ roomName: '', capacity: '', buildingBlock: '', status: 'Available' }); 
                    }} 
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-2.5 px-4 rounded-xl transition-all text-sm"
                  >
                    Kansal
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Table Section */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800">Liska Qolalka</h2>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-xs uppercase font-semibold text-slate-500 tracking-wider">
                    <th className="px-6 py-3.5">Magaca Qolka</th>
                    <th className="px-6 py-3.5">Capacity</th>
                    <th className="px-6 py-3.5">Block</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                  {rooms.map((room) => (
                    <tr key={room.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-semibold text-slate-800">{room.roomName}</td>
                      <td className="px-6 py-4">{room.capacity} Arday</td>
                      <td className="px-6 py-4">{room.buildingBlock || '-'}</td>
                      <td className="px-6 py-4">{getStatusBadge(room.status)}</td>
                      
                      {/* Action Icons */}
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center space-x-2">
                          <button 
                            onClick={() => handleEdit(room)} 
                            className="p-2 text-indigo-600 hover:text-indigo-900 hover:bg-indigo-50 rounded-lg transition-all"
                            title="Wax ka beddel"
                          >
                            <Pencil size={18} />
                          </button>
                          <button 
                            onClick={() => openDeleteConfirmation(room)} 
                            className="p-2 text-rose-600 hover:text-rose-900 hover:bg-rose-50 rounded-lg transition-all"
                            title="Tir qolkan"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {rooms.length === 0 && (
                    <tr>
                      <td colSpan="5" className="px-6 py-10 text-center text-slate-400">
                        Qolal lagu diiwaangeliyay nidaamka ma jiraan.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>

      {/* 🔴 CUSTOM DELETE CONFIRMATION MODAL */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
            
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-rose-100 text-rose-600 rounded-xl">
                <AlertTriangle size={24} />
              </div>
              <button 
                onClick={() => setIsDeleteModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X size={20} />
              </button>
            </div>

            <h3 className="text-xl font-bold text-slate-800">Xaqiijinta Tirida Qolka</h3>
            <p className="text-slate-600 text-sm mt-2 leading-relaxed">
              Muddane Maamule, ma hubtaa inaad tirtiraysid qolka <span className="font-semibold text-slate-900">"{selectedRoomToDelete?.roomName}"</span>? 
              <br />
              <span className="text-rose-600 font-medium">Fadlan ogaaw xogtan mar haddii la tiro lama soo celin karo!</span>
            </p>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button 
                onClick={() => setIsDeleteModalOpen(false)}
                className="px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-all"
              >
                Kansal (Jooji)
              </button>
              <button 
                onClick={confirmDelete}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-sm transition-all"
              >
                Haa, Tir Xogta
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default ExamRooms;