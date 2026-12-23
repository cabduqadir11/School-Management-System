import React, { useState, useEffect } from 'react';
import { Pencil, Trash2, AlertTriangle, X, DoorOpen, Search } from 'lucide-react';

const ExamRoomAdjustment = () => {
  const [adjustments, setAdjustments] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [students, setStudents] = useState([]);

  const [formData, setFormData] = useState({
    examId: 1,
    roomId: '',
    studentId: '',
    seatNumber: '',
    remarks: ''
  });

  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRoomFilter, setSelectedRoomFilter] = useState('');

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedAdjustmentToDelete, setSelectedAdjustmentToDelete] = useState(null);

  useEffect(() => {
    fetchAdjustments();
    fetchRooms();
    fetchStudents();
  }, []);

  const fetchAdjustments = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/exam-room-adjustments');
      const data = await response.json();
      if (Array.isArray(data)) {
        setAdjustments(data);
      } else if (data.data && Array.isArray(data.data)) {
        setAdjustments(data.data);
      } else {
        setAdjustments([]);
      }
    } catch (error) {
      console.error('Cilad ayaa dhacday soo kaxaynta adjustments-ka:', error);
      setAdjustments([]);
    }
  };

  const fetchRooms = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/exam-rooms');
      const data = await response.json();
      setRooms(Array.isArray(data) ? data : (data.data || []));
    } catch (error) {
      console.error('Cilad ayaa dhacday soo kaxaynta qolalka:', error);
      setRooms([]);
    }
  };

  const fetchStudents = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/students');
      const data = await response.json();
      setStudents(Array.isArray(data) ? data : (data.data || []));
    } catch (error) {
      console.error('Cilad ayaa dhacday soo kaxaynta ardayda:', error);
      setStudents([]);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const getStudentObj = (adj) => {
    if (!adj) return null;
    if (adj.student && typeof adj.student === 'object') {
      return adj.student;
    }
    const sId = typeof adj.student === 'string' ? adj.student : (adj.studentId || '');
    return students.find(s => String(s.id || s._id || s.studentId) === String(sId)) || null;
  };

  const getRoomObj = (adj) => {
    if (!adj) return null;
    if (adj.room && typeof adj.room === 'object') {
      return adj.room;
    }
    const rId = typeof adj.room === 'string' ? adj.room : (adj.roomId || '');
    return rooms.find(r => String(r.id || r._id || r.roomId) === String(rId)) || null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const url = editingId 
        ? `http://localhost:5000/api/exam-room-adjustments/${editingId}`
        : 'http://localhost:5000/api/exam-room-adjustments';

      const method = editingId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const responseData = await response.json();

      if (response.ok) {
        setMessage({ 
          text: editingId ? 'Xogta waa la cusbooneysiiyay!' : 'Ardayda waa loo qoondeeyay qolka si guul ah!', 
          type: 'success' 
        });
        setFormData({ examId: 1, roomId: '', studentId: '', seatNumber: '', remarks: '' });
        setEditingId(null);
        fetchAdjustments();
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

  const handleEdit = (adj) => {
    const studentObj = getStudentObj(adj);
    const roomObj = getRoomObj(adj);

    setFormData({
      examId: adj.examId || 1,
      roomId: roomObj ? String(roomObj.id || roomObj._id || roomObj.roomId || '') : String(adj.roomId || ''),
      studentId: studentObj ? String(studentObj.id || studentObj._id || studentObj.studentId || '') : String(adj.studentId || ''),
      seatNumber: adj.seatNumber || '',
      remarks: adj.remarks || ''
    });
    setEditingId(adj.id || adj._id);
  };

  const openDeleteConfirmation = (adj) => {
    setSelectedAdjustmentToDelete(adj);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedAdjustmentToDelete) return;

    try {
      const response = await fetch(`http://localhost:5000/api/exam-room-adjustments/${selectedAdjustmentToDelete.id || selectedAdjustmentToDelete._id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setMessage({ text: 'Qoondeynta waa la tiray si guul ah!', type: 'success' });
        fetchAdjustments();
        setTimeout(() => setMessage(null), 3000);
      } else {
        setMessage({ text: 'Cilad ayaa ka dhacday tirida xogta.', type: 'error' });
      }
    } catch (error) {
      console.error('Cilad dhanka tirida ah:', error);
    } finally {
      setIsDeleteModalOpen(false);
      setSelectedAdjustmentToDelete(null);
    }
  };

  const filteredAdjustments = Array.isArray(adjustments) ? adjustments.filter((adj) => {
    const studentObj = getStudentObj(adj);
    const studentName = studentObj ? `${studentObj.firstName || ''} ${studentObj.lastName || ''}`.toLowerCase() : '';
    
    const roomObj = getRoomObj(adj);
    const roomName = roomObj ? (roomObj.roomName || '').toLowerCase() : '';
    
    const seatNum = adj.seatNumber ? adj.seatNumber.toLowerCase() : '';
    const searchLower = searchTerm.toLowerCase();

    const matchesSearch = studentName.includes(searchLower) || roomName.includes(searchLower) || seatNum.includes(searchLower);
    
    const rId = roomObj ? String(roomObj.id || roomObj._id || roomObj.roomId) : String(adj.roomId || '');
    const matchesRoomFilter = selectedRoomFilter === '' || rId === String(selectedRoomFilter);

    return matchesSearch && matchesRoomFilter;
  }) : [];

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10 relative">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header Section */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Isku-hagaajinta Qolalka Imtixaanka</h1>
            <p className="text-slate-500 text-sm mt-1">U qoondee ardayda qolalka imtixaanka iyo lambarada kuraasta.</p>
          </div>
          <div className="bg-indigo-50 px-4 py-2 rounded-xl border border-indigo-100 text-indigo-700 text-sm font-semibold">
            Wadarta Qoondeynta: {Array.isArray(adjustments) ? adjustments.length : 0}
          </div>
        </div>

        {/* Alert Message */}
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
              {editingId ? 'Cusbooneysii Qoondeynta' : 'Qoondee Arday Cusub'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Dooro Ardayga</label>
                <select 
                  name="studentId" 
                  value={formData.studentId} 
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm text-slate-800 bg-white transition-all"
                >
                  <option value="">-- Dooro Arday --</option>
                  {Array.isArray(students) && students.map((s, index) => {
                    const studentValue = String(s.id || s._id || s.studentId || '');
                    return (
                      <option key={studentValue || index} value={studentValue}>
                        {s.firstName} {s.lastName} {s.studentId ? `(${s.studentId})` : ''}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Dooro Qolka Imtixaanka</label>
                <select 
                  name="roomId" 
                  value={formData.roomId} 
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm text-slate-800 bg-white transition-all"
                >
                  <option value="">-- Dooro Qol --</option>
                  {Array.isArray(rooms) && rooms.map((r, index) => {
                    const roomValue = String(r.id || r._id || r.roomId || '');
                    return (
                      <option key={roomValue || index} value={roomValue}>
                        {r.roomName} (Capacity: {r.capacity})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Lambar Kursi / Seat Number</label>
                <input 
                  type="text" 
                  name="seatNumber" 
                  placeholder="Tusaale: Seat-01, A-12" 
                  value={formData.seatNumber} 
                  onChange={handleChange} 
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm text-slate-800 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Faahfaahin / Remarks (Optional)</label>
                <input 
                  type="text" 
                  name="remarks" 
                  placeholder="Tusaale: Row 1, Safka Hore" 
                  value={formData.remarks} 
                  onChange={handleChange} 
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm text-slate-800 transition-all"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button 
                  type="submit" 
                  disabled={loading}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 px-4 rounded-xl shadow-sm transition-all text-sm disabled:opacity-50"
                >
                  {loading ? 'Keydinayaa...' : editingId ? 'Cusbooneysii' : 'Qoondee Kursiga'}
                </button>
                
                {editingId && (
                  <button 
                    type="button" 
                    onClick={() => { 
                      setEditingId(null); 
                      setFormData({ examId: 1, roomId: '', studentId: '', seatNumber: '', remarks: '' }); 
                    }} 
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-2.5 px-4 rounded-xl transition-all text-sm"
                  >
                    Kansal
                  </button>
                )}
              </div>

            </form>
          </div>

          {/* Table Section with Search & Filter */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
            
            <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h2 className="text-lg font-bold text-slate-800">Liska Qoondeynta</h2>
              
              <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
                <div className="relative w-full sm:w-48">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                    <Search size={16} />
                  </span>
                  <input 
                    type="text" 
                    placeholder="Raadi arday, qol..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800"
                  />
                </div>

                <div className="relative w-full sm:w-44">
                  <select
                    value={selectedRoomFilter}
                    onChange={(e) => setSelectedRoomFilter(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 bg-white"
                  >
                    <option value="">Dhammaan Qolalka</option>
                    {Array.isArray(rooms) && rooms.map((r, index) => {
                      const roomFilterVal = String(r.id || r._id || r.roomId || '');
                      return (
                        <option key={roomFilterVal || index} value={roomFilterVal}>
                          {r.roomName}
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>
            </div>
            
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-xs uppercase font-semibold text-slate-500 tracking-wider">
                    <th className="px-6 py-3.5">Ardayga</th>
                    <th className="px-6 py-3.5">Qolka</th>
                    <th className="px-6 py-3.5">Kursiga</th>
                    <th className="px-6 py-3.5">Remarks</th>
                    <th className="px-6 py-3.5 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                  {filteredAdjustments.map((adj, index) => {
                    const studentObj = getStudentObj(adj);
                    const roomObj = getRoomObj(adj);

                    return (
                      <tr key={adj.id || adj._id || index} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 font-semibold text-slate-800">
                          {studentObj ? `${studentObj.firstName || ''} ${studentObj.lastName || ''}` : `ID: ${adj.studentId || 'Banaan'}`}
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                            <DoorOpen size={14} className="text-slate-500" />
                            {roomObj ? roomObj.roomName : `Room ID: ${adj.roomId || 'Banaan'}`}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-mono text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-100">
                            {adj.seatNumber || 'Unassigned'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-500 text-xs">
                          {adj.remarks || '-'}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center space-x-2">
                            <button 
                              onClick={() => handleEdit(adj)} 
                              className="p-2 text-indigo-600 hover:text-indigo-900 hover:bg-indigo-50 rounded-lg transition-all"
                              title="Wax ka beddel"
                            >
                              <Pencil size={18} />
                            </button>
                            <button 
                              onClick={() => openDeleteConfirmation(adj)} 
                              className="p-2 text-rose-600 hover:text-rose-900 hover:bg-rose-50 rounded-lg transition-all"
                              title="Tir qoondeyntan"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredAdjustments.length === 0 && (
                    <tr>
                      <td colSpan="5" className="px-6 py-10 text-center text-slate-400">
                        Lama helin xog u dhiganta raadintaada ama xogta weli lama soo gelin.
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

            <h3 className="text-xl font-bold text-slate-800">Xaqiijinta Tirida Qoondeynta</h3>
            <p className="text-slate-600 text-sm mt-2 leading-relaxed">
              Muddane Maamule, ma hubtaa inaad tirtiraysid qoondeynta kursiga ardayda 
              <span className="font-semibold text-slate-900">
                {(() => {
                  const s = getStudentObj(selectedAdjustmentToDelete);
                  return s ? ` ${s.firstName || ''} ${s.lastName || ''}` : '';
                })()}
              </span>? 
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

export default ExamRoomAdjustment;