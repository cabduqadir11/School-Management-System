import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import logo from '../photo/Al-Halim logo.jpg'; 
import coverImg from '../photo/Al-Halim kofar.jpg'; 

// Samee Dynamic Base URL si uu ula jaanqaado meesha uu App-ka ka shaqeynayo
const API_BASE_URL = process.env.REACT_APP_API_URL || `http://${window.location.hostname}:5000`;

const ReportsModule = () => {
  const [activeTab, setActiveTab] = useState('students');
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [finance, setFinance] = useState([]);
  const [clearance, setClearance] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [classesList, setClassesList] = useState([]); // 🟢 Liiska fasallada oo laga soo qaadayo backend-ka
  const [loading, setLoading] = useState(false);

  // Filter & Search States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGender, setSelectedGender] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedClass, setSelectedClass] = useState('All');

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // 🟢 Soo qaado liiska fasallada (Classes) si filter-ka fasalku u shaqeeyo
  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/classes`);
        const data = res.data.data || res.data.classes || res.data || [];
        setClassesList(Array.isArray(data) ? data : []);
      } catch (err) {
        console.warn("Could not fetch classes list:", err);
      }
    };
    fetchClasses();
  }, []);

  // Fetch Reports
  const fetchStudentReport = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/api/reports/students`);
      const payload = res.data.data || res.data.students || res.data.result || res.data || [];
      setStudents(Array.isArray(payload) ? payload : []);
    } catch (err) {
      setStudents([
        { id: 'S101', full_name: 'Ahmed Mohamed', gender: 'Male', class_name: 'A0', phone: '615111222', status: 'Active' },
        { id: 'S102', full_name: 'Hawo Aweis Abukar', gender: 'Female', class_name: 'A0', phone: '618333444', status: 'Active' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const fetchTeacherReport = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/api/reports/teachers`);
      const payload = res.data.data || res.data.teachers || res.data.result || res.data || [];
      setTeachers(Array.isArray(payload) ? payload : []);
    } catch (err) {
      setTeachers([
        { id: 'T01', full_name: 'Ustadh Ibrahim', subject: 'Mathematics', phone: '615998877', status: 'Active' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const fetchFinanceReport = async () => {
    setLoading(true);
    try {
      let url = `${API_BASE_URL}/api/finance/fees-report?status=All`;
      if (selectedStatus && selectedStatus !== 'All') {
        url = `${API_BASE_URL}/api/finance/fees-report?status=${selectedStatus}`;
      }
      if (selectedClass && selectedClass !== 'All') {
        url += `&classId=${selectedClass}`;
      }

      const res = await axios.get(url);
      const rawFees = res.data.data || res.data.fees || res.data.result || res.data || [];
      const feesArray = Array.isArray(rawFees) ? rawFees : [];

      // 🟢 Si sax ah u habee xogta finance-ka ee ka timaadda backend-ka cusub
      const formattedFinance = feesArray.map(item => ({
        id: item.receiptNo || item.id || 'REC-000',
        full_name: item.studentName || item.student_name || '—',
        amount: item.paidAmount !== undefined ? item.paidAmount : (item.amount || 0),
        type: item.feeType || item.fee_type || 'Monthly Fee',
        phone: item.phone || '—',
        status: item.status || 'Active',
        classId: item.classId || item.Student?.classId || ''
      }));

      setFinance(formattedFinance);
    } catch (err) {
      console.error("Finance Report Error:", err);
      setFinance([
        { id: 'REC-643695', full_name: 'Hawo Aweis Abukar', amount: 4.00, type: 'Monthly Fee', phone: '618333444', status: 'Partial' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const fetchClearanceReport = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/api/reports/clearance`);
      const payload = res.data.data || res.data.clearance || res.data.result || res.data || [];
      setClearance(Array.isArray(payload) ? payload : []);
    } catch (err) {
      setClearance([
        { id: 'C-01', full_name: 'Hawo Aweis Abukar', term: 'Term 1 Exam', clearance_status: 'Cleared', phone: '618333444', status: 'Active' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const fetchAttendanceReport = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/api/reports/attendance`);
      const payload = res.data.data || res.data.attendance || res.data.result || res.data || [];
      setAttendance(Array.isArray(payload) ? payload : []);
    } catch (err) {
      setAttendance([
        { id: 'ATT-1', full_name: 'Hawo Aweis Abukar', exam_room: 'Room A', attendance_rate: '98%', phone: '618333444', status: 'Active' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'students') fetchStudentReport();
    else if (activeTab === 'teachers') fetchTeacherReport();
    else if (activeTab === 'finance') fetchFinanceReport();
    else if (activeTab === 'clearance') fetchClearanceReport();
    else if (activeTab === 'attendance') fetchAttendanceReport();
  }, [activeTab, selectedStatus, selectedClass]);

  // 🟢 Dynamic Class Options List (Waxay isticmaashaa classesList ama students)
  const availableClasses = useMemo(() => {
    if (classesList.length > 0) {
      return classesList; // Waxay keeneysaa { id, className }
    }
    const classes = students
      .map((s) => s.class_name || s.class)
      .filter((c) => Boolean(c));
    return Array.from(new Set(classes)).map(c => ({ id: c, className: c }));
  }, [classesList, students]);

  // Reset Filters Function
  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedGender('All');
    setSelectedStatus('All');
    setSelectedClass('All');
    setCurrentPage(1);
  };

  // Search & Filter Logic based on Active Tab
  const filteredData = useMemo(() => {
    let rawData = [];
    if (activeTab === 'students') rawData = students;
    else if (activeTab === 'teachers') rawData = teachers;
    else if (activeTab === 'finance') rawData = finance;
    else if (activeTab === 'clearance') rawData = clearance;
    else if (activeTab === 'attendance') rawData = attendance;

    return rawData.filter((item) => {
      const name = String(item.full_name || item.name || item.title || '').toLowerCase();
      const id = String(item.id || item.student_id || item.teacher_id || '').toLowerCase();
      const query = searchTerm.trim().toLowerCase();

      const matchesSearch = query === '' || name.includes(query) || id.includes(query);

      const itemGender = String(item.gender || '').toLowerCase();
      const matchesGender = selectedGender === 'All' || itemGender === selectedGender.toLowerCase();

      const itemStatus = String(item.status || item.payment_status || 'Active').toLowerCase();
      const matchesStatus = selectedStatus === 'All' || itemStatus === selectedStatus.toLowerCase();

      // Halka filter-ka fasalka
      const itemClass = String(item.class_name || item.class || item.classId || '');
      const matchesClass = selectedClass === 'All' || itemClass === selectedClass;

      return matchesSearch && matchesGender && matchesStatus && matchesClass;
    });
  }, [activeTab, students, teachers, finance, clearance, attendance, searchTerm, selectedGender, selectedStatus, selectedClass]);

  // Pagination Logic
  const totalPages = Math.ceil(filteredData.length / itemsPerPage) || 1;
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(start, start + itemsPerPage);
  }, [filteredData, currentPage]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="p-8 bg-gradient-to-br from-slate-50 via-indigo-50/20 to-slate-100 min-h-screen relative print:p-0 print:bg-white">
      
      {/* CSS Print Styles */}
      <style>{`
        @media print {
          .no-print {
            display: none !important;
          }
          body {
            background: white !important;
            color: black !important;
            -webkit-print-color-adjust: exact;
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
          }
          @page {
            size: auto;
            margin: 8mm;
          }
          .print-container {
            box-shadow: none !important;
            border: none !important;
            padding: 0 !important;
            margin: 0 !important;
            max-width: 100% !important;
            width: 100% !important;
          }
          .print-cover-wrapper {
            width: 100% !important;
            display: block !important;
            margin-bottom: 10px !important;
          }
        }
      `}</style>

      <div className="max-w-7xl mx-auto bg-white/85 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden border border-slate-200/60 p-8 transition-all print-container">
        
        {/* Cover Header */}
        <div className="print-cover-wrapper w-full hidden print:block mb-4">
          <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white p-1">
            <img 
              src={coverImg} 
              alt="Al-Halim School Cover" 
              className="w-full max-h-[110px] object-fill block"
            />
          </div>
        </div>

        {/* Header & Logo & Print Button */}
        <div className="flex flex-col lg:flex-row justify-between items-center mb-8 gap-6 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm no-print">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-indigo-100 shadow-md flex-shrink-0 bg-slate-50">
              <img src={logo} alt="Al-Halim Logo" className="w-full h-full object-contain block mx-auto" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                Reports Module
              </h1>
              <p className="text-xs font-semibold text-slate-400 mt-1 uppercase tracking-wider">
                Search, Filter and Print Comprehensive Reports
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-2 cursor-pointer"
            >
              🖨️ Print Report
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2 no-print">
          <button
            onClick={() => { setActiveTab('students'); setSelectedClass('All'); }}
            className={`px-5 py-2.5 rounded-2xl text-xs font-extrabold transition-all shadow-sm whitespace-nowrap cursor-pointer ${
              activeTab === 'students' ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-50'
            }`}
          >
            👨‍🎓 Students ({students.length})
          </button>
          
          <button
            onClick={() => { setActiveTab('teachers'); setSelectedClass('All'); }}
            className={`px-5 py-2.5 rounded-2xl text-xs font-extrabold transition-all shadow-sm whitespace-nowrap cursor-pointer ${
              activeTab === 'teachers' ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-50'
            }`}
          >
            👨‍🏫 Teachers ({teachers.length})
          </button>

          <button
            onClick={() => setActiveTab('finance')}
            className={`px-5 py-2.5 rounded-2xl text-xs font-extrabold transition-all shadow-sm whitespace-nowrap cursor-pointer ${
              activeTab === 'finance' ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-50'
            }`}
          >
            💰 Finance & Income ({finance.length})
          </button>

          <button
            onClick={() => { setActiveTab('clearance'); setSelectedClass('All'); }}
            className={`px-5 py-2.5 rounded-2xl text-xs font-extrabold transition-all shadow-sm whitespace-nowrap cursor-pointer ${
              activeTab === 'clearance' ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-50'
            }`}
          >
            📋 Clearance Card ({clearance.length})
          </button>

          <button
            onClick={() => { setActiveTab('attendance'); setSelectedClass('All'); }}
            className={`px-5 py-2.5 rounded-2xl text-xs font-extrabold transition-all shadow-sm whitespace-nowrap cursor-pointer ${
              activeTab === 'attendance' ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-50'
            }`}
          >
            📅 Attendance & Exams ({attendance.length})
          </button>
        </div>

        {/* Search & Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 mb-6 bg-slate-50/80 p-4 rounded-2xl border border-slate-200/60 no-print items-center">
          <div className="relative">
            <input
              type="text"
              placeholder="Search by Name or ID..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-indigo-500 shadow-sm"
            />
          </div>

          {activeTab === 'students' ? (
            <select
              value={selectedGender}
              onChange={(e) => {
                setSelectedGender(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-indigo-500 shadow-sm cursor-pointer"
            >
              <option value="All">All Genders</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          ) : (
            <div className="hidden md:block"></div>
          )}

          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-indigo-500 shadow-sm cursor-pointer"
          >
            <option value="All">All Status</option>
            <option value="Active">Active / Paid</option>
            <option value="Inactive">Inactive / Pending</option>
          </select>

          {/* 🟢 Class Filter (Waqtigaan wuxuu ka shaqaynayaa Students iyo Finance labadaba iyadoo la isticmaalayo ID ama magac) */}
          {activeTab === 'students' || activeTab === 'finance' ? (
            <select
              value={selectedClass}
              onChange={(e) => {
                setSelectedClass(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-indigo-500 shadow-sm cursor-pointer"
            >
              <option value="All">All Classes</option>
              {availableClasses.map((cls) => (
                <option key={cls.id || cls} value={cls.id || cls}>
                  {cls.className ? `Class ${cls.className}` : `Class ${cls}`}
                </option>
              ))}
            </select>
          ) : (
            <div className="hidden md:block"></div>
          )}

          <button
            onClick={handleResetFilters}
            className="w-full px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/80 rounded-xl text-xs font-bold transition shadow-sm cursor-pointer active:scale-95 flex items-center justify-center gap-1"
          >
            🔄 Reset Filters
          </button>
        </div>

        {/* Content Section */}
        {loading ? (
          <div className="text-center py-20 text-slate-400 font-medium animate-pulse">Loading report data...</div>
        ) : (
          <div>
            <div className="flex justify-between items-center mb-4 no-print">
              <h2 className="text-sm font-black text-slate-700 uppercase tracking-wider">
                {activeTab === 'students' && 'Registered Students List'}
                {activeTab === 'teachers' && 'Registered Teachers List'}
                {activeTab === 'finance' && 'Financial & Income Report'}
                {activeTab === 'clearance' && 'Student Clearance Card Status'}
                {activeTab === 'attendance' && 'Attendance & Exam Rooms Report'}
              </h2>
              <span className="text-xs font-bold bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-xl border border-indigo-100">
                Found Records: {filteredData.length}
              </span>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200/80 shadow-sm bg-white print:border-slate-300 print:shadow-none">
              <table className="min-w-full divide-y divide-slate-100 text-sm print:divide-slate-300">
                <thead className="bg-slate-50/70 text-slate-600 print:bg-slate-100">
                  <tr>
                    <th className="px-6 py-3 text-left font-black text-xs uppercase tracking-wider">ID</th>
                    <th className="px-6 py-3 text-left font-black text-xs uppercase tracking-wider">Name</th>

                    {activeTab === 'students' && (
                      <>
                        <th className="px-6 py-3 text-left font-black text-xs uppercase tracking-wider">Gender</th>
                        <th className="px-6 py-3 text-left font-black text-xs uppercase tracking-wider">Class</th>
                      </>
                    )}
                    {activeTab === 'teachers' && (
                      <th className="px-6 py-3 text-left font-black text-xs uppercase tracking-wider">Subject</th>
                    )}
                    {activeTab === 'finance' && (
                      <>
                        <th className="px-6 py-3 text-left font-black text-xs uppercase tracking-wider">Amount</th>
                        <th className="px-6 py-3 text-left font-black text-xs uppercase tracking-wider">Type</th>
                      </>
                    )}
                    {activeTab === 'clearance' && (
                      <>
                        <th className="px-6 py-3 text-left font-black text-xs uppercase tracking-wider">Term / Fee</th>
                        <th className="px-6 py-3 text-left font-black text-xs uppercase tracking-wider">Clearance Status</th>
                      </>
                    )}
                    {activeTab === 'attendance' && (
                      <>
                        <th className="px-6 py-3 text-left font-black text-xs uppercase tracking-wider">Exam Room</th>
                        <th className="px-6 py-3 text-left font-black text-xs uppercase tracking-wider">Attendance Rate</th>
                      </>
                    )}

                    <th className="px-6 py-3 text-left font-black text-xs uppercase tracking-wider">Phone</th>
                    <th className="px-6 py-3 text-left font-black text-xs uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 print:divide-slate-200">
                  {paginatedData.length > 0 ? (
                    paginatedData.map((item, index) => (
                      <tr key={item.id || index} className="hover:bg-indigo-50/30 transition-colors">
                        <td className="px-6 py-3 font-bold text-slate-500 text-xs">
                          #{item.id || 'N/A'}
                        </td>
                        <td className="px-6 py-3 font-bold text-slate-800">
                          {item.full_name || item.name || '—'}
                        </td>

                        {activeTab === 'students' && (
                          <>
                            <td className="px-6 py-3 text-slate-600 font-semibold text-xs">{item.gender || '—'}</td>
                            <td className="px-6 py-3 text-indigo-600 font-extrabold text-xs">{item.class_name || item.className || '—'}</td>
                          </>
                        )}
                        {activeTab === 'teachers' && (
                          <td className="px-6 py-3 text-indigo-600 font-extrabold text-xs">{item.subject || '—'}</td>
                        )}
                        {activeTab === 'finance' && (
                          <>
                            <td className="px-6 py-3 text-emerald-600 font-extrabold text-xs">${item.amount || 0}</td>
                            <td className="px-6 py-3 text-slate-600 font-semibold text-xs">{item.type || 'Income'}</td>
                          </>
                        )}
                        {activeTab === 'clearance' && (
                          <>
                            <td className="px-6 py-3 text-slate-600 font-semibold text-xs">{item.term || 'General'}</td>
                            <td className="px-6 py-3 text-amber-600 font-extrabold text-xs">{item.clearance_status || 'Cleared'}</td>
                          </>
                        )}
                        {activeTab === 'attendance' && (
                          <>
                            <td className="px-6 py-3 text-blue-600 font-extrabold text-xs">{item.exam_room || 'Room A'}</td>
                            <td className="px-6 py-3 text-slate-600 font-semibold text-xs">{item.attendance_rate || '95%'}</td>
                          </>
                        )}

                        <td className="px-6 py-3 text-slate-600 font-semibold text-xs">{item.phone || '—'}</td>
                        <td className="px-6 py-3">
                          <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                            String(item.status).toLowerCase() === 'inactive' || String(item.status).toLowerCase() === 'pending' || String(item.status).toLowerCase() === 'unpaid'
                              ? 'bg-rose-50 text-rose-600 border border-rose-100' 
                              : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                          }`}>
                            {item.status || 'Active'}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="text-center py-16 text-slate-400 font-medium">
                        No matching records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex justify-between items-center mt-6 no-print">
                <p className="text-xs text-slate-500 font-semibold">
                  Page <span className="text-slate-900 font-bold">{currentPage}</span> of <span className="text-slate-900 font-bold">{totalPages}</span>
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-xl text-xs font-bold disabled:opacity-50 hover:bg-slate-50 cursor-pointer"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-xl text-xs font-bold disabled:opacity-50 hover:bg-slate-50 cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

export default ReportsModule;