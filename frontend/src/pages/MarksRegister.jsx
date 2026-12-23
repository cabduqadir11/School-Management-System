import React, { useState, useEffect } from 'react';
import { Pencil, Trash2, Search, CheckCircle, XCircle, AlertTriangle, Printer, FileSpreadsheet, Award, X } from 'lucide-react';
import alHalimLogo from '../photo/Al-Halim kofar.jpg'; 

const MarksRegister = () => {
  const [marks, setMarks] = useState([]);
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [exams, setExams] = useState([]);
  const [classes, setClasses] = useState([]);

  const [formData, setFormData] = useState({
    examId: '',
    studentId: '',
    subjectId: '',
    marksObtained: '',
    totalMarks: '100',
    remarks: ''
  });

  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClassFilter, setSelectedClassFilter] = useState('');

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [markToDelete, setMarkToDelete] = useState(null);

  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [printClassId, setPrintClassId] = useState('');

  useEffect(() => {
    fetchMarks();
    fetchStudents();
    fetchSubjects();
    fetchExams();
    fetchClasses();
  }, []);

  const fetchMarks = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/marks');
      const data = await response.json();
      setMarks(Array.isArray(data) ? data : (data.data || []));
    } catch (error) {
      console.error('Cilad marks:', error);
      setMarks([]);
    }
  };

  const fetchStudents = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/students');
      const data = await response.json();
      setStudents(Array.isArray(data) ? data : (data.data || []));
    } catch (error) {
      console.error('Cilad ardayda:', error);
    }
  };

  const fetchSubjects = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/subjects');
      const data = await response.json();
      setSubjects(Array.isArray(data) ? data : (data.data || []));
    } catch (error) {
      console.error('Cilad maaddooyinka:', error);
    }
  };

  const fetchExams = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/exams');
      const data = await response.json();
      setExams(Array.isArray(data) ? data : (data.data || []));
    } catch (error) {
      console.error('Cilad imtixaanaadka:', error);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/classes');
      const data = await response.json();
      setClasses(Array.isArray(data) ? data : (data.data || []));
    } catch (error) {
      console.error('Cilad fasallada:', error);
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
        ? `http://localhost:5000/api/marks/${editingId}`
        : 'http://localhost:5000/api/marks';

      const method = editingId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const responseData = await response.json();

      if (response.ok) {
        setMessage({ 
          text: editingId ? 'Dhibcaha waa la cusbooneysiiyay!' : 'Dhibcaha si guul ah ayaa loo diiwaan geliyay!', 
          type: 'success' 
        });
        setFormData({ examId: '', studentId: '', subjectId: '', marksObtained: '', totalMarks: '100', remarks: '' });
        setEditingId(null);
        fetchMarks();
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

  const handleEdit = (mark) => {
    setFormData({
      examId: mark.examId || '',
      studentId: mark.studentId || '',
      subjectId: mark.subjectId || '',
      marksObtained: mark.marksObtained || '',
      totalMarks: mark.totalMarks || '100',
      remarks: mark.remarks || ''
    });
    setEditingId(mark.id);
  };

  const confirmDelete = (mark) => {
    setMarkToDelete(mark);
    setDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (!markToDelete) return;

    try {
      const response = await fetch(`http://localhost:5000/api/marks/${markToDelete.id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setMessage({ text: 'Dhibcaha waa la tirtiray!', type: 'success' });
        fetchMarks();
        setTimeout(() => setMessage(null), 3000);
      } else {
        setMessage({ text: 'Cilad ayaa ka dhacday tirtiridda.', type: 'error' });
      }
    } catch (error) {
      console.error('Cilad tirtirid:', error);
    } finally {
      setDeleteModalOpen(false);
      setMarkToDelete(null);
    }
  };

  const exportToExcel = () => {
    const headers = ["Ardayga", "Fasalka", "Maaddada", "Dhibcaha", "Wadarta Guud", "Boqolkiiba", "Grade", "Status"];
    const rows = filteredMarks.map(m => {
      const student = students.find(s => String(s.id || s.studentId || s._id) === String(m.studentId));
      const className = getClassName(student?.classId);
      return [
        `"${getStudentName(m.studentId)}"`,
        `"${className}"`,
        `"${getSubjectName(m.subjectId)}"`,
        m.marksObtained,
        m.totalMarks,
        m.percentage ? `${Number(m.percentage).toFixed(1)}%` : '-',
        m.grade || '-',
        m.status || '-'
      ];
    });

    let csvContent = "data:text/csv;charset=utf-8,\uFEFF" 
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "Marks_Register_Report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStudent = (studentId) => {
    return students.find(s => String(s.id || s.studentId || s._id) === String(studentId));
  };

  const getStudentName = (studentId) => {
    const student = getStudent(studentId);
    return student ? `${student.firstName || ''} ${student.lastName || ''}`.trim() : `Arday ID: ${studentId}`;
  };

  const getClassName = (classId) => {
    const cls = classes.find(c => String(c.id || c._id) === String(classId));
    return cls ? cls.name || cls.className : 'Fasal Lama Yaqaan';
  };

  const getSubjectName = (subjectId) => {
    const subject = subjects.find(sub => String(sub.id || sub._id) === String(subjectId));
    return subject ? subject.name || subject.subjectName : `Subject ID: ${subjectId}`;
  };

  const filteredMarks = marks.filter((m) => {
    const student = getStudent(m.studentId);
    const sName = getStudentName(m.studentId).toLowerCase();
    const subName = getSubjectName(m.subjectId).toLowerCase();
    const query = searchTerm.toLowerCase();

    const matchesSearch = sName.includes(query) || subName.includes(query);
    const matchesClass = selectedClassFilter ? String(student?.classId) === String(selectedClassFilter) : true;

    return matchesSearch && matchesClass;
  });

  const printableMarks = printClassId 
    ? marks.filter(m => String(getStudent(m.studentId)?.classId) === String(printClassId))
    : marks;

  return (
    <div className="min-h-screen bg-slate-100/70 p-4 md:p-8 relative">
      
      {/* 🖨️ STYLING GAAR AH OO LOO TALA GALAY IN UU DAABACAADDA NADIIFIYO */}
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #printable-area, #printable-area * {
            visibility: visible !important;
          }
          #printable-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 10px !important;
            background: white !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header Section */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shadow-inner">
              <Award size={26} />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-extrabold text-slate-800 tracking-tight">Diiwaanka Dhibcaha (Marks Register)</h1>
              <p className="text-slate-500 text-xs md:text-sm mt-0.5">Nidaamka Maamulka Imtixaanaadka iyo Buundooyinka Ardayda</p>
            </div>
          </div>
          <div className="bg-indigo-50/80 border border-indigo-100 px-4 py-2 rounded-2xl text-indigo-700 text-xs font-bold shadow-sm">
            Wadarta Diiwaanka: {marks.length}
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
              {editingId ? 'Cusbooneysii Dhibcaha' : 'Geli Dhibco Cusub'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">Imtixaanka</label>
                <select 
                  name="examId" 
                  value={formData.examId} 
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                >
                  <option value="">-- Dooro Imtixaan --</option>
                  {exams.map((ex, i) => (
                    <option key={ex.id || i} value={ex.id}>{ex.name || ex.title || `Imtixaan ${ex.id}`}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">Ardayga</label>
                <select 
                  name="studentId" 
                  value={formData.studentId} 
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                >
                  <option value="">-- Dooro Arday --</option>
                  {students.map((st, i) => {
                    const studentRealId = st.id || st.studentId || st._id;
                    return (
                      <option key={studentRealId || i} value={studentRealId}>
                        {st.firstName || ''} {st.lastName || ''} ({getClassName(st.classId)})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">Maaddada</label>
                <select 
                  name="subjectId" 
                  value={formData.subjectId} 
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                >
                  <option value="">-- Dooro Maaddo --</option>
                  {subjects.map((sub, i) => (
                    <option key={sub.id || i} value={sub.id || sub._id}>{sub.name || sub.subjectName}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">Dhibcaha La Keenay</label>
                  <input 
                    type="number" 
                    name="marksObtained" 
                    placeholder="Tusaale: 85" 
                    value={formData.marksObtained} 
                    onChange={handleChange} 
                    required
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">Wadarta Guud</label>
                  <input 
                    type="number" 
                    name="totalMarks" 
                    value={formData.totalMarks} 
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
                  placeholder="Tusaale: Aad u fiican" 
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
                  {loading ? 'Keydinayaa...' : editingId ? 'Cusbooneysii' : 'Keydi Dhibcaha'}
                </button>
                {editingId && (
                  <button 
                    type="button" 
                    onClick={() => { setEditingId(null); setFormData({ examId: '', studentId: '', subjectId: '', marksObtained: '', totalMarks: '100', remarks: '' }); }} 
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3 px-4 rounded-2xl text-sm transition"
                  >
                    Kansal
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Table & Tools Card */}
          <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden flex flex-col">
            
            <div className="p-6 border-b border-slate-100 flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <h2 className="text-base font-bold text-slate-800">Liiska Buundooyinka</h2>
                
                <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                  <button 
                    onClick={exportToExcel}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-bold transition shadow-2xs"
                  >
                    <FileSpreadsheet size={15} />
                    <span>Excel</span>
                  </button>

                  <button 
                    onClick={() => setPrintModalOpen(true)}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-700 text-xs font-bold transition shadow-2xs"
                  >
                    <Printer size={15} />
                    <span>Print / PDF Fasal</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <div className="relative flex-1">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                    <Search size={15} />
                  </span>
                  <input 
                    type="text" 
                    placeholder="Raadi magaca ardayga ama maaddada..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>

                <div className="w-full sm:w-48">
                  <select
                    value={selectedClassFilter}
                    onChange={(e) => setSelectedClassFilter(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none"
                  >
                    <option value="">Dhamaan Fasallada</option>
                    {classes.map((cls, i) => (
                      <option key={cls.id || i} value={cls.id || cls._id}>{cls.name || cls.className}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-100 text-[11px] uppercase tracking-wider font-bold text-slate-500">
                    <th className="px-5 py-4">Ardayga</th>
                    <th className="px-5 py-4">Fasalka</th>
                    <th className="px-5 py-4">Maaddada</th>
                    <th className="px-5 py-4">Dhibcaha</th>
                    <th className="px-5 py-4">Average%</th>
                    <th className="px-5 py-4">Grade</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                  {filteredMarks.map((m) => {
                    const student = getStudent(m.studentId);
                    return (
                      <tr key={m.id} className="hover:bg-slate-50/60 transition">
                        <td className="px-5 py-4 font-semibold text-slate-800">{getStudentName(m.studentId)}</td>
                        <td className="px-5 py-4 text-slate-600 text-xs font-medium">{getClassName(student?.classId)}</td>
                        <td className="px-5 py-4 text-slate-600 font-medium">{getSubjectName(m.subjectId)}</td>
                        <td className="px-5 py-4 font-mono text-xs font-bold text-slate-900 bg-slate-50/50 rounded-lg">
                          {m.marksObtained} / {m.totalMarks}
                        </td>
                        <td className="px-5 py-4 text-xs font-bold text-slate-600">
                          {m.percentage ? `${Number(m.percentage).toFixed(1)}%` : '-'}
                        </td>
                        <td className="px-5 py-4">
                          <span className="px-2.5 py-1 rounded-lg text-xs font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-100">
                            {m.grade || '-'}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold ${
                            m.status === 'Pass' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}>
                            {m.status === 'Pass' ? <CheckCircle size={13} /> : <XCircle size={13} />}
                            {m.status || '-'}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-center">
                          <div className="flex items-center justify-center space-x-1">
                            <button onClick={() => handleEdit(m)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-xl transition" title="Wax ka beddel">
                              <Pencil size={17} />
                            </button>
                            <button onClick={() => confirmDelete(m)} className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition" title="Tirtir">
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredMarks.length === 0 && (
                    <tr>
                      <td colSpan="8" className="px-6 py-12 text-center text-slate-400 font-medium">
                        Lama helin wax dhibco ah oo ku habboon raadintaada.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

          </div>

        </div>
      </div>

      {/* 🖨️ PRINT PREVIEW & CLASS SELECTION MODAL */}
      {printModalOpen && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            
            {/* Modal Header (Lama daabacayo) */}
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50 no-print">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-600">
                  <Printer size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-800">Daabacaadda Warbixinta Dhibcaha (Print Preview)</h3>
                  <p className="text-xs text-slate-500">Dooro fasalka aad rabto in aad soo saarto warbixintiisa</p>
                </div>
              </div>
              <button 
                onClick={() => setPrintModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 rounded-full transition"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Toolbar (Lama daabacayo) */}
            <div className="p-4 bg-slate-100/60 border-b border-slate-200 flex justify-between items-center gap-3 no-print">
              <div className="flex items-center gap-2">
                <label className="text-xs font-bold text-slate-700 whitespace-nowrap">Fasalka:</label>
                <select
                  value={printClassId}
                  onChange={(e) => setPrintClassId(e.target.value)}
                  className="px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white font-medium"
                >
                  <option value="">-- Dhamaan Fasallada --</option>
                  {classes.map((cls, i) => (
                    <option key={cls.id || i} value={cls.id || cls._id}>{cls.name || cls.className}</option>
                  ))}
                </select>
              </div>

              <button
                onClick={() => window.print()}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-2 rounded-xl text-xs flex items-center gap-2 shadow-sm transition"
              >
                <Printer size={15} />
                <span>Daabaco Hadda (Print)</span>
              </button>
            </div>

            {/* 📄 QAYBTA OO KELIYA LA DAABACAAYO (PRINTABLE AREA) */}
            <div className="p-8 overflow-y-auto bg-white flex-1 space-y-6" id="printable-area">
              
              {/* School Header oo banner-ka object-fill la siiyay si uu u wada buuxiyo width-ka iyo height-ka */}
              <div className="border-b border-slate-300 pb-4 space-y-3 w-full">
                <div className="w-full h-36 sm:h-44 overflow-hidden rounded-xl border border-slate-200 bg-white flex justify-center">
                  <img 
                    src={alHalimLogo} 
                    alt="Al-Halim School Cover" 
                    className="w-full h-full object-fill block mx-auto"
                  />
                </div>
                <div className="text-center space-y-1">
                  <h2 className="text-lg font-black text-slate-900 uppercase">AL-HALIM SCHOOL SYSTEM</h2>
                  <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">Warbixinta Buundooyinka Ardayda</p>
                  <p className="text-xs text-slate-500">
                    Fasalka: <span className="font-bold text-slate-800">{printClassId ? getClassName(printClassId) : 'Dhamaan Fasallada'}</span> | 
                    Taariikhda: {new Date().toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Printable Table */}
              <table className="w-full text-left border-collapse border border-slate-400 text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-900 font-extrabold uppercase text-[10px]">
                    <th className="border border-slate-400 p-2.5">#</th>
                    <th className="border border-slate-400 p-2.5">Magaca Ardayga</th>
                    <th className="border border-slate-400 p-2.5">Fasalka</th>
                    <th className="border border-slate-400 p-2.5">Maaddada</th>
                    <th className="border border-slate-400 p-2.5">Dhibcaha</th>
                    <th className="border border-slate-400 p-2.5">Average %</th>
                    <th className="border border-slate-400 p-2.5">Grade</th>
                    <th className="border border-slate-400 p-2.5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {printableMarks.map((m, index) => {
                    const student = getStudent(m.studentId);
                    return (
                      <tr key={m.id || index}>
                        <td className="border border-slate-300 p-2.5 text-center">{index + 1}</td>
                        <td className="border border-slate-300 p-2.5 font-bold text-slate-900">{getStudentName(m.studentId)}</td>
                        <td className="border border-slate-300 p-2.5">{getClassName(student?.classId)}</td>
                        <td className="border border-slate-300 p-2.5">{getSubjectName(m.subjectId)}</td>
                        <td className="border border-slate-300 p-2.5 font-mono font-bold">{m.marksObtained} / {m.totalMarks}</td>
                        <td className="border border-slate-300 p-2.5">{m.percentage ? `${Number(m.percentage).toFixed(1)}%` : '-'}</td>
                        <td className="border border-slate-300 p-2.5 font-bold text-center">{m.grade || '-'}</td>
                        <td className="border border-slate-300 p-2.5 font-bold">{m.status || '-'}</td>
                      </tr>
                    );
                  })}
                  {printableMarks.length === 0 && (
                    <tr>
                      <td colSpan="8" className="border border-slate-300 p-6 text-center text-slate-400">
                        Lama helin wax xog ah oo fasalkan la xiriira.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              {/* Signature section */}
              <div className="pt-12 flex justify-between text-xs font-bold text-slate-800 px-4">
                <div>Maamulka Imtixaanaadka: ___________________</div>
                <div>Saxiixa Maamulaha: ___________________</div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-md w-full p-6 space-y-5">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 shrink-0">
                <AlertTriangle size={24} />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-800">Ma hubtaa in aad tirtiraysid?</h3>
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

export default MarksRegister;