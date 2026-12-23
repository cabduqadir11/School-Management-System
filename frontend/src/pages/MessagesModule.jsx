import React, { useState, useEffect } from 'react';
import axios from 'axios';

const MessagesModule = () => {
  const [activeTab, setActiveTab] = useState('inbox');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [successNotice, setSuccessNotice] = useState('');

  // States-ka Custom Delete Modal-ka
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [messageToDelete, setMessageToDelete] = useState(null);

  const [formData, setFormData] = useState({
    receiver_type: 'student',
    receiver_id: '',
    subject: '',
    message: '',
    category: 'General'
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  const fetchMessages = async (endpoint) => {
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:5000/api/messages/${endpoint}`);
      setMessages(res.data.data);
    } catch (err) {
      console.error('Error fetching messages:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'inbox') fetchMessages('inbox');
    if (activeTab === 'fees') fetchMessages('fees-report');
    if (activeTab === 'student-rep') fetchMessages('student-report');
  }, [activeTab]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessNotice('');
    try {
      if (isEditing) {
        await axios.put(`http://localhost:5000/api/messages/update/${editId}`, {
          subject: formData.subject,
          message: formData.message,
          category: formData.category,
          receiver_type: formData.receiver_type
        });
        setSuccessNotice('Fariinta si guul leh ayaa loo beddelay! ✏️');
        setIsEditing(false);
        setEditId(null);
      } else {
        await axios.post('http://localhost:5000/api/messages/send', {
          ...formData,
          sender_id: 1 
        });
        setSuccessNotice('Fariinta si guul leh ayaa loo diray! 🚀');
      }

      setFormData({ receiver_type: 'student', receiver_id: '', subject: '', message: '', category: 'General' });
    } catch (err) {
      alert('Cilad ayaa dhacday, fadlan dib u eeg.');
    }
  };

  const handleEditClick = (item) => {
    setIsEditing(true);
    setEditId(item.id);
    setFormData({
      receiver_type: item.receiverType || 'student',
      receiver_id: item.receiverId || '',
      subject: item.subject,
      message: item.message,
      category: item.category || 'General'
    });
    setSuccessNotice('');
    setActiveTab('new');
  };

  // Furitaanka Modal-ka tirtiridda
  const promptDelete = (item) => {
    setMessageToDelete(item);
    setShowDeleteModal(true);
  };

  // Fulinta tirtiridda dhabta ah markuu maamuluhu gujiyo "Haa, Tirtir"
  const confirmDelete = async () => {
    if (!messageToDelete) return;

    try {
      await axios.delete(`http://localhost:5000/api/messages/delete/${messageToDelete.id}`);
      setSuccessNotice('Fariinta si guul leh ayaa loo tirtiray! ❌');
      setShowDeleteModal(false);
      setMessageToDelete(null);

      if (activeTab === 'inbox') fetchMessages('inbox');
      if (activeTab === 'fees') fetchMessages('fees-report');
      if (activeTab === 'student-rep') fetchMessages('student-report');
    } catch (err) {
      alert('Cilad ayaa ka dhacday tirtiridda fariinta.');
      setShowDeleteModal(false);
    }
  };

  return (
    <div className="p-8 bg-gradient-to-br from-slate-50 via-indigo-50/20 to-slate-100 min-h-screen relative">
      <div className="max-w-7xl mx-auto bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden border border-slate-200/60 p-8 transition-all">
        
        {/* Header & Navigation Tabs */}
        <div className="flex flex-col lg:flex-row justify-between items-center mb-8 gap-6 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <span className="w-3 h-3 bg-indigo-600 rounded-full inline-block animate-pulse"></span>
              Maamulka Fariimaha & Warbixinta
            </h1>
            <p className="text-xs font-semibold text-slate-400 mt-1 uppercase tracking-wider">Halkan waxaad ka maamuli kartaa fariimaha dugsiga oo dhan</p>
          </div>
          
          <div className="flex flex-wrap gap-2.5">
            {[
              { id: 'inbox', label: '📥 Inbox Items' },
              { id: 'new', label: isEditing ? '✏️ Edit Message' : '✍️ New Message' },
              { id: 'fees', label: '💰 Fees Report' },
              { id: 'student-rep', label: '🎓 Student Report' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  if (tab.id !== 'new') {
                    setIsEditing(false);
                    setFormData({ receiver_type: 'student', receiver_id: '', subject: '', message: '', category: 'General' });
                  }
                  setActiveTab(tab.id);
                  setSuccessNotice('');
                }}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 shadow-sm ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-indigo-200 shadow-lg scale-105'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/80 hover:border-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content Section */}
        {activeTab === 'new' ? (
          <div className="max-w-2xl mx-auto py-2">
            
            {/* Success Banner */}
            {successNotice && (
              <div className="mb-6 bg-emerald-50 border border-emerald-200 text-emerald-800 px-5 py-4 rounded-2xl flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-3">
                  <span className="text-xl">🎉</span>
                  <span className="text-sm font-bold">{successNotice}</span>
                </div>
                <button 
                  onClick={() => setSuccessNotice('')}
                  className="text-emerald-500 hover:text-emerald-700 font-bold text-lg"
                >
                  &times;
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-xl shadow-slate-100 space-y-5">
              <h2 className="text-lg font-black text-slate-800 mb-2 border-b border-slate-100 pb-3">
                {isEditing ? 'Wax Ka Beddel Fariinta' : 'Dir Fariin Cusub'}
              </h2>
            
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wider">Nooca Qaataha</label>
                  <select
                    value={formData.receiver_type}
                    onChange={(e) => setFormData({...formData, receiver_type: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition"
                  >
                    <option value="student">Student</option>
                    <option value="teacher">Teacher</option>
                    <option value="all">All Users</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wider">Qaybta Fariinta</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition"
                  >
                    <option value="General">General</option>
                    <option value="Fees Report">Fees Report</option>
                    <option value="Student Report">Student Report</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wider">Cinwaanka (Subject)</label>
                <input
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({...formData, subject: e.target.value})}
                  placeholder="Gali cinwaanka fariinta..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wider">Fariinta (Message Content)</label>
                <textarea
                  rows="4"
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({...formData, message: e.target.value})}
                  placeholder="Qor fariintaada halkan..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition"
                ></textarea>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-indigo-200"
                >
                  {isEditing ? 'Keydi Isbeddelka ✏️' : 'Dir Fariinta 🚀'}
                </button>
                {isEditing && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      setActiveTab('inbox');
                    }}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold px-6 py-3.5 rounded-xl transition"
                  >
                    Jooji
                  </button>
                )}
              </div>
            </form>
          </div>
        ) : (
          <div>
            {successNotice && (
              <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl flex items-center justify-between text-sm font-bold shadow-sm">
                <span>{successNotice}</span>
                <button onClick={() => setSuccessNotice('')} className="text-emerald-500 hover:text-emerald-700">&times;</button>
              </div>
            )}

            <h2 className="text-base font-black text-slate-700 mb-4 tracking-tight uppercase">
              {activeTab === 'inbox' && '📥 Fariimaha Soo Galay (Inbox Items)'}
              {activeTab === 'fees' && '💰 Warbixinta Biilasha (Fees Report Messages)'}
              {activeTab === 'student-rep' && '🎓 Warbixinta Ardayda (Student Report Messages)'}
            </h2>

            {loading ? (
              <div className="text-center py-16 text-slate-400 font-medium animate-pulse">Fadlan sug, xogta waa la soo wadaa...</div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-slate-200/80 shadow-sm bg-white">
                <table className="min-w-full divide-y divide-slate-100 text-sm">
                  <thead className="bg-slate-50/70 text-slate-600">
                    <tr>
                      <th className="px-6 py-4 text-left font-black text-xs uppercase tracking-wider">ID</th>
                      <th className="px-6 py-4 text-left font-black text-xs uppercase tracking-wider">Qaybta</th>
                      <th className="px-6 py-4 text-left font-black text-xs uppercase tracking-wider">Cinwaanka</th>
                      <th className="px-6 py-4 text-left font-black text-xs uppercase tracking-wider">Fariinta</th>
                      <th className="px-6 py-4 text-left font-black text-xs uppercase tracking-wider">Taariikhda</th>
                      <th className="px-6 py-4 text-center font-black text-xs uppercase tracking-wider">Falka (Actions)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {messages.length > 0 ? (
                      messages.map((item) => (
                        <tr key={item.id} className="hover:bg-indigo-50/30 transition-colors">
                          <td className="px-6 py-4 font-bold text-slate-400 text-xs">#{item.id}</td>
                          <td className="px-6 py-4 font-bold text-indigo-600">
                            <span className="bg-indigo-50/80 text-indigo-700 px-3 py-1 rounded-lg border border-indigo-100 text-xs font-extrabold">{item.category}</span>
                          </td>
                          <td className="px-6 py-4 font-bold text-slate-800">{item.subject}</td>
                          <td className="px-6 py-4 text-slate-600 font-medium max-w-xs truncate">{item.message}</td>
                          <td className="px-6 py-4 text-slate-400 text-xs font-semibold">
                            {new Date(item.createdAt || item.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 text-center">
                            <div className="flex items-center justify-center gap-2">
                              {/* EDIT ICON BUTTON */}
                              <button
                                onClick={() => handleEditClick(item)}
                                title="Wax ka beddel"
                                className="p-2 bg-indigo-50 hover:bg-indigo-600 text-indigo-600 hover:text-white rounded-xl transition shadow-sm group"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                                </svg>
                              </button>
                              
                              {/* DELETE ICON BUTTON (Triggers Custom Modal) */}
                              <button
                                onClick={() => promptDelete(item)}
                                title="Tirtir fariinta"
                                className="p-2 bg-rose-50 hover:bg-rose-600 text-rose-500 hover:text-white rounded-xl transition shadow-sm group"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                                </svg>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="text-center py-16 text-slate-400 font-medium">Lama helin wax fariimo ah.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </div>

      {/* 🌟 CUSTOM DELETE CONFIRMATION MODAL (Sanduuqa quruxda badan ee tirtiridda) */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl border border-slate-100 text-center transform transition-all scale-100">
            
            {/* Icon-ka Digniinta */}
            <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-2xl mx-auto flex items-center justify-center mb-5 shadow-inner">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
              </svg>
            </div>

            <h3 className="text-xl font-black text-slate-900 mb-2">Maamule, ma hubtaa?</h3>
            <p className="text-sm font-medium text-slate-500 mb-6 px-4">
              Ma hubtaa in aad rabto in aad tirtirto fariintan? <strong className="text-rose-600 block mt-1">Ogow: Dib u sooma celin kartid xogtan!</strong>
            </p>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3.5 rounded-2xl transition"
              >
                Jooji (Cancel)
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold py-3.5 rounded-2xl transition shadow-lg shadow-rose-200"
              >
                Haa, Tirtir 🗑️
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default MessagesModule;