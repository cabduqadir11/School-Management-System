import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { 
  FileText, Plus, Edit3, Trash2, 
  RefreshCw, AlertTriangle, X, Check, Loader2 
} from 'lucide-react';

// API Base URL - Environment Variable ama fallback localhost
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Helper Function: Xisaabinta Status-ka otomaatigga ah (Timezone-Safe)
const calculateStatus = (startDate, endDate) => {
  if (!startDate || !endDate) return 'Pending';

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Kala dhiib taariikhda si looga fogaado timezone offset bugs (YYYY-MM-DD)
  const [sYear, sMonth, sDay] = startDate.split('-').map(Number);
  const start = new Date(sYear, sMonth - 1, sDay, 0, 0, 0, 0);

  const [eYear, eMonth, eDay] = endDate.split('-').map(Number);
  const end = new Date(eYear, eMonth - 1, eDay, 23, 59, 59, 999);

  if (today < start) {
    return 'Pending';
  } else if (today >= start && today <= end) {
    return 'Active';
  } else {
    return 'Completed';
  }
};

const ExamManagement = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedExamId, setSelectedExamId] = useState(null);

  // Modal Delete State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [examToDelete, setExamToDelete] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    term: '',
    academicYear: '2025-2026',
    startDate: '',
    endDate: '',
    status: 'Pending'
  });

  // Authorization Headers
  const getAxiosConfig = useCallback(() => {
    const token = localStorage.getItem('token');
    const cleanToken = token ? token.replace(/"/g, '') : '';
    return {
      headers: { Authorization: `Bearer ${cleanToken}` }
    };
  }, []);

  // 1. Fetch All Exams (READ)
  const fetchExams = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/exams`, getAxiosConfig());
      setExams(res.data);
    } catch (err) {
      console.error("Exams fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [getAxiosConfig]);

  useEffect(() => {
    fetchExams();
  }, [fetchExams]);

  // Handle Input Changes & Auto-update Status
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    setFormData((prev) => {
      const updatedForm = { ...prev, [name]: value };
      
      if (name === 'startDate' || name === 'endDate') {
        const start = name === 'startDate' ? value : prev.startDate;
        const end = name === 'endDate' ? value : prev.endDate;
        updatedForm.status = calculateStatus(start, end);
      }
      
      return updatedForm;
    });
  };

  // Reset Form
  const resetForm = () => {
    setIsEditing(false);
    setSelectedExamId(null);
    setFormData({
      title: '',
      term: '',
      academicYear: '2025-2026',
      startDate: '',
      endDate: '',
      status: 'Pending'
    });
  };

  // 2. Submit Form (CREATE or UPDATE)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (isEditing) {
        await axios.put(`${API_BASE_URL}/exams/${selectedExamId}`, formData, getAxiosConfig());
      } else {
        await axios.post(`${API_BASE_URL}/exams`, formData, getAxiosConfig());
      }
      resetForm();
      await fetchExams();
    } catch (err) {
      console.error("Error saving exam:", err);
      alert(err.response?.data?.message || "Cilad ayaa dhacday waqtiga kaydinta!");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Format Helper for Date Inputs (YYYY-MM-DD)
  const formatDateForInput = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';
    return date.toISOString().split('T')[0];
  };

  // 3. Populate Form for Edit
  const handleEdit = (exam) => {
    setIsEditing(true);
    setSelectedExamId(exam.id);
    const startFormatted = formatDateForInput(exam.startDate);
    const endFormatted = formatDateForInput(exam.endDate);

    setFormData({
      title: exam.title || '',
      term: exam.term || '',
      academicYear: exam.academicYear || '2025-2026',
      startDate: startFormatted,
      endDate: endFormatted,
      status: calculateStatus(startFormatted, endFormatted)
    });
  };

  // 4. Trigger Delete Modal
  const openDeleteModal = (exam) => {
    setExamToDelete(exam);
    setDeleteModalOpen(true);
  };

  // 5. Confirm DELETE Exam
  const confirmDelete = async () => {
    if (!examToDelete) return;
    setIsDeleting(true);
    try {
      await axios.delete(`${API_BASE_URL}/exams/${examToDelete.id}`, getAxiosConfig());
      setDeleteModalOpen(false);
      setExamToDelete(null);
      await fetchExams();
    } catch (err) {
      console.error("Error deleting exam:", err);
      alert(err.response?.data?.message || "Cilad ayaa dhacday waqtiga tirtirista!");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="p-8 bg-slate-50 min-h-screen relative">
      
      {/* Header */}
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-3">
            <FileText className="text-blue-600" size={28} />
            Exam Management
          </h1>
          <p className="text-slate-500 text-sm mt-1">Maaree Imtixaannada Guud, Terms-ka, iyo Xilliyada Imtixaanka</p>
        </div>
        <button 
          onClick={fetchExams}
          disabled={loading}
          className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2 text-sm font-semibold shadow-sm disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin text-blue-600" : ""} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* --- FORM SECTION (CREATE / UPDATE) --- */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 h-fit">
          <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            {isEditing ? <Edit3 size={18} className="text-amber-500" /> : <Plus size={18} className="text-blue-500" />}
            {isEditing ? 'Wax ka Baddal Exam' : 'Dhamaystir / Abuur Exam Cusub'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-600 uppercase mb-1 block">Exam Title</label>
              <input 
                type="text"
                name="title"
                placeholder="e.g. Midterm Examination"
                value={formData.title}
                onChange={handleChange}
                required
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:border-blue-500 font-medium"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-600 uppercase mb-1 block">Term / Meerto</label>
                <input 
                  type="text"
                  name="term"
                  placeholder="e.g. Term 1, Semester 1"
                  value={formData.term}
                  onChange={handleChange}
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:border-blue-500 font-medium"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 uppercase mb-1 block">Academic Year</label>
                <input 
                  type="text"
                  name="academicYear"
                  placeholder="2025-2026"
                  value={formData.academicYear}
                  onChange={handleChange}
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:border-blue-500 font-medium"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-600 uppercase mb-1 block">Start Date</label>
                <input 
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:border-blue-500 font-medium"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 uppercase mb-1 block">End Date</label>
                <input 
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleChange}
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:border-blue-500 font-medium"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 uppercase mb-1 block">Status (Auto Calculated)</label>
              <select 
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:border-blue-500 font-medium"
              >
                <option value="Pending">Pending (Ma Bilaaban)</option>
                <option value="Active">Active (Hadday Socotaa)</option>
                <option value="Completed">Completed (Waa Dhamaatay)</option>
              </select>
            </div>

            <div className="flex gap-3 pt-4">
              <button 
                type="submit"
                disabled={isSubmitting}
                className={`flex-1 py-3 text-white rounded-xl text-sm font-bold shadow-md transition-all flex justify-center items-center gap-2 ${
                  isEditing ? 'bg-amber-500 hover:bg-amber-600' : 'bg-blue-600 hover:bg-blue-700'
                } disabled:opacity-50`}
              >
                {isSubmitting && <Loader2 size={16} className="animate-spin" />}
                {isEditing ? 'Cusbooneysii' : 'Kaydi Exam'}
              </button>

              {isEditing && (
                <button 
                  type="button"
                  onClick={resetForm}
                  disabled={isSubmitting}
                  className="py-3 px-4 bg-slate-100 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-200 transition-all"
                >
                  Kansal
                </button>
              )}
            </div>
          </form>
        </div>

        {/* --- EXAMS LIST TABLE (READ) --- */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <h2 className="text-lg font-bold text-slate-800 mb-6">Liiska Imtixaannada Active-ka ah</h2>

          {loading ? (
            <div className="text-center py-10 text-slate-400 font-medium flex justify-center items-center gap-2">
              <Loader2 size={20} className="animate-spin text-blue-600" />
              Xogta waa la soo rarayaa...
            </div>
          ) : exams.length === 0 ? (
            <div className="text-center py-10 text-slate-400 font-medium">Wax exam ah oo hore loo abuuray ma jiraan.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-black uppercase text-slate-400 tracking-wider">
                    <th className="pb-3">Title & Term</th>
                    <th className="pb-3">Year</th>
                    <th className="pb-3">Dates</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-sm">
                  {exams.map((exam) => {
                    const startFormatted = formatDateForInput(exam.startDate);
                    const endFormatted = formatDateForInput(exam.endDate);
                    const currentStatus = calculateStatus(startFormatted, endFormatted);

                    return (
                      <tr key={exam.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-4">
                          <p className="font-bold text-slate-800">{exam.title}</p>
                          <p className="text-xs text-blue-600 font-semibold">{exam.term}</p>
                        </td>
                        <td className="py-4 font-medium text-slate-600">{exam.academicYear}</td>
                        <td className="py-4 text-xs font-medium text-slate-500">
                          {exam.startDate ? new Date(exam.startDate).toLocaleDateString() : 'N/A'} - <br/>
                          {exam.endDate ? new Date(exam.endDate).toLocaleDateString() : 'N/A'}
                        </td>
                        <td className="py-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            currentStatus === 'Active' ? 'bg-green-100 text-green-700 animate-pulse' :
                            currentStatus === 'Completed' ? 'bg-blue-50 text-blue-600' :
                            'bg-amber-50 text-amber-600'
                          }`}>
                            {currentStatus}
                          </span>
                        </td>
                        <td className="py-4 text-right space-x-2">
                          <button 
                            onClick={() => handleEdit(exam)}
                            className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-amber-50 hover:text-amber-600 transition-all inline-block cursor-pointer"
                          >
                            <Edit3 size={16} />
                          </button>
                          <button 
                            onClick={() => openDeleteModal(exam)}
                            className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-red-50 hover:text-red-600 transition-all inline-block cursor-pointer"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>

      {/* --- DELETE CONFIRMATION MODAL --- */}
      {deleteModalOpen && examToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 w-full max-w-md overflow-hidden transform transition-all">
            
            {/* Modal Header */}
            <div className="bg-red-50 p-6 border-b border-red-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-red-100 text-red-600 rounded-2xl">
                  <AlertTriangle size={24} />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-800 uppercase tracking-tight">Xaqiijinta Tirtirista</h3>
                  <p className="text-[11px] font-semibold text-red-500">Fadlan fiiri xogta ka hor intaad tirtirin</p>
                </div>
              </div>
              <button 
                onClick={() => setDeleteModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-white/50 transition-all"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6">
              <p className="text-slate-700 text-sm font-semibold mb-4 leading-relaxed">
                Ma hubtaa inaad rabto inaad nidaamka ka tirtirto imtixaankan?
              </p>

              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 mb-6">
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Magaca Exam</span>
                    <span className="font-extrabold text-slate-800">{examToDelete.title}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Term-ka</span>
                    <span className="font-bold text-blue-600">{examToDelete.term}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Sanad Dugsiyeedka</span>
                    <span className="font-semibold text-slate-700">{examToDelete.academicYear}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Xaaladda (Status)</span>
                    <span className="font-bold text-amber-600">
                      {calculateStatus(formatDateForInput(examToDelete.startDate), formatDateForInput(examToDelete.endDate))}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-slate-400 italic">
                * Note: Xogtan marka la tirtiro dib loo soo celin karo ma aha.
              </p>
            </div>

            {/* Modal Actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button
                onClick={() => setDeleteModalOpen(false)}
                disabled={isDeleting}
                className="px-5 py-2.5 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl text-xs hover:bg-slate-100 transition-all cursor-pointer disabled:opacity-50"
              >
                Kansal
              </button>
              <button
                onClick={confirmDelete}
                disabled={isDeleting}
                className="px-5 py-2.5 bg-red-600 text-white font-bold rounded-xl text-xs hover:bg-red-700 shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                Haa, Tirtir Exam-ka
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default ExamManagement;