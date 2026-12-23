import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import logo from '../photo/Al-Halim logo.jpg'; 
import coverHeader from '../photo/Al-Halim kofar.jpg'; 

const StudentRanks = () => {
  const [ranks, setRanks] = useState([]);
  const [classes, setClasses] = useState([]);
  const [gradeRules, setGradeRules] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [loading, setLoading] = useState(false);
  
  const printRef = useRef();

  useEffect(() => {
    axios.get('http://localhost:5000/api/classes')
      .then(res => setClasses(res.data))
      .catch(err => console.log('Classes error:', err));

    axios.get('http://localhost:5000/api/grades')
      .then(res => setGradeRules(res.data))
      .catch(err => console.log('Grades config error:', err));
  }, []);

  const fetchRanks = async () => {
    setLoading(true);
    try {
      let url = 'http://localhost:5000/api/marks/student-ranks';
      if (selectedClass) {
        url += `?classId=${selectedClass}`;
      }
      const response = await axios.get(url);
      setRanks(response.data);
    } catch (error) {
      console.error('Cilad ayaa dhacday:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRanks();
  }, [selectedClass]);

  const getDynamicGradeAndStatus = (avg) => {
    if (!gradeRules || gradeRules.length === 0) {
      const grade = avg >= 90 ? 'A' : avg >= 80 ? 'B' : avg >= 70 ? 'C' : avg >= 60 ? 'D' : 'F';
      const status = avg >= 50 ? 'Pass' : 'Fail';
      return { grade, status };
    }

    const matchedRule = gradeRules.find(rule => avg >= rule.minPercentage && avg <= rule.maxPercentage);
    
    if (matchedRule) {
      const grade = matchedRule.gradeName || matchedRule.grade || 'F';
      const status = grade.toUpperCase() === 'F' ? 'Fail' : 'Pass';
      return { grade, status };
    }

    return { grade: 'F', status: 'Fail' };
  };

  const handlePrint = () => {
    const printContent = printRef.current.innerHTML;
    const originalContent = document.body.innerHTML;

    document.body.innerHTML = printContent;
    window.print();
    document.body.innerHTML = originalContent;
    window.location.reload();
  };

  const handleExportExcel = () => {
    let csvContent = "data:text/csv;charset=utf-8,Rank,ID,Magaca Ardayga,Dhibcaha La Keenay,Wadarta Guud,Celceliska (%),Fasalka,Grade,Status\n";
    ranks.forEach(row => {
      const className = row.classId ? (classes.find(c => (c.id || c.classId) === row.classId)?.className || 'A0') : 'A0';
      const avg = row.averagePercentage || 0;
      const { grade, status } = getDynamicGradeAndStatus(avg);
      
      csvContent += `${row.rank},${row.studentId},"${row.studentName}",${row.totalObtained},${row.totalPossible},${avg}%,${className},${grade},${status}\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "student_ranks.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-6 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100 p-8">
        
        <div className="flex flex-col lg:flex-row justify-between items-center mb-8 gap-6 bg-slate-900/5 p-6 rounded-2xl border border-slate-200/60">
          <div className="flex items-center gap-4">
            <img src={logo} alt="Al-Halim Logo" className="w-14 h-14 object-cover rounded-2xl shadow-md border border-white" />
            <div>
              <h1 className="text-2xl font-black text-slate-800 tracking-tight">Kala-horraynta Ardayda</h1>
              <p className="text-sm font-medium text-slate-500 mt-0.5">Natiijooyinka imtixaannada iyo qiimaynta guud ee ardayda</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 items-center w-full lg:w-auto justify-end">
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="border border-slate-300 bg-white rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
            >
              <option value="">Dhammaan Fasallada (All Classes)</option>
              {classes.map((cls) => (
                <option key={cls.id || cls.classId} value={cls.id || cls.classId}>
                  {cls.className || cls.name}
                </option>
              ))}
            </select>

            <button
              onClick={handlePrint}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-md hover:shadow-lg flex items-center gap-2"
            >
              🖨️ Print
            </button>

            <button
              onClick={handleExportExcel}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-md hover:shadow-lg flex items-center gap-2"
            >
              📊 Export Excel
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-16 text-slate-400 font-medium">Fadlan sug, xogta waa la soo wadaa...</div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-sm">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-100 text-slate-700">
                <tr>
                  <th className="px-5 py-4 text-left font-black tracking-wider border-r border-slate-200 w-20">RANK</th>
                  <th className="px-5 py-4 text-left font-black tracking-wider border-r border-slate-200">ID</th>
                  <th className="px-5 py-4 text-left font-black tracking-wider border-r border-slate-200">MAGACA ARDAYGA</th>
                  <th className="px-5 py-4 text-left font-black tracking-wider border-r border-slate-200">DHIBCAHA LA KEENAY</th>
                  <th className="px-5 py-4 text-left font-black tracking-wider border-r border-slate-200">WADARTA GUUD</th>
                  <th className="px-5 py-4 text-left font-black tracking-wider border-r border-slate-200">CELCELISKA (%)</th>
                  <th className="px-5 py-4 text-left font-black tracking-wider border-r border-slate-200">FASALKA</th>
                  <th className="px-5 py-4 text-left font-black tracking-wider border-r border-slate-200">GRADE</th>
                  <th className="px-5 py-4 text-left font-black tracking-wider">STATUS</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-100">
                {ranks.length > 0 ? (
                  ranks.map((item) => {
                    const studentClass = item.classId ? (classes.find(c => (c.id || c.classId) === item.classId)?.className || 'A0') : 'A0';
                    const avg = item.averagePercentage || 0;
                    const { grade, status } = getDynamicGradeAndStatus(avg);
                    const isPass = status.toLowerCase() === 'pass';

                    return (
                      <tr key={item.studentId} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-5 py-4 whitespace-nowrap border-r border-slate-100">
                          <span className={`inline-flex items-center justify-center px-3 py-1 rounded-full text-xs font-black ${
                            item.rank === 1 ? 'bg-amber-100 text-amber-800' :
                            item.rank === 2 ? 'bg-slate-200 text-slate-800' :
                            item.rank === 3 ? 'bg-orange-100 text-orange-800' : 'bg-slate-100 text-slate-600'
                          }`}>
                            #{item.rank}
                          </span>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap font-semibold text-slate-500 border-r border-slate-100">
                          {item.studentId}
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap font-bold text-slate-900 border-r border-slate-100">
                          {item.studentName}
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap font-bold text-slate-700 border-r border-slate-100">
                          {item.totalObtained}
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap font-bold text-slate-700 border-r border-slate-100">
                          {item.totalPossible}
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap border-r border-slate-100">
                          <span className="font-black text-indigo-700 bg-indigo-50/80 px-3 py-1 rounded-lg border border-indigo-100">
                            {avg}%
                          </span>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap font-bold text-slate-700 border-r border-slate-100">
                          {studentClass}
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap font-black text-slate-900 border-r border-slate-100">
                          {grade}
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <span className={`px-3 py-1 rounded-lg text-xs font-black tracking-wide ${
                            isPass ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-rose-100 text-rose-800 border border-rose-200'
                          }`}>
                            {status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="9" className="text-center py-12 text-slate-400 font-medium">Lama helin wax xog ah oo ku saabsan kala-horraynta.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* --- HIDDEN PRINT AREA --- */}
      <div className="hidden">
        <div ref={printRef} className="p-4 bg-white">
          <div className="mb-3 w-full">
            <img 
              src={coverHeader} 
              alt="Al-Halim Header" 
              className="w-full h-auto object-contain block border-b border-slate-900 pb-2"
            />
          </div>

          <div className="text-center mb-4">
            <h2 className="text-xs font-black text-slate-900 tracking-wider">AL-HALIM SCHOOL SYSTEM</h2>
            <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest mt-0.5">WARBIXINTA BUUNDOOYINKA ARDAYDA</p>
            <div className="flex justify-center gap-2 text-[10px] text-slate-500 mt-0.5 font-medium">
              <span>Fasalka: {selectedClass ? classes.find(c => (c.id || c.classId) === selectedClass)?.className || 'Fasalka La Xulay' : 'Dhammaan Fasallada'}</span>
              <span>•</span>
              <span>Taariikhda: {new Date().toLocaleDateString()}</span>
            </div>
          </div>

          <table className="min-w-full divide-y divide-slate-200 text-[11px]">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="px-2 py-1.5 text-left font-black border-r border-slate-200">#</th>
                <th className="px-2 py-1.5 text-left font-black border-r border-slate-200">ID</th>
                <th className="px-2 py-1.5 text-left font-black border-r border-slate-200">MAGACA ARDAYGA</th>
                <th className="px-2 py-1.5 text-left font-black border-r border-slate-200">FASALKA</th>
                <th className="px-2 py-1.5 text-left font-black border-r border-slate-200">DHIBCAHA</th>
                <th className="px-2 py-1.5 text-left font-black border-r border-slate-200">CELCELIS (%)</th>
                <th className="px-2 py-1.5 text-left font-black border-r border-slate-200">GRADE</th>
                <th className="px-2 py-1.5 text-left font-black">STATUS</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-100">
              {ranks.length > 0 ? (
                ranks.map((item) => {
                  const studentClass = item.classId ? (classes.find(c => (c.id || c.classId) === item.classId)?.className || 'A0') : 'A0';
                  const avg = item.averagePercentage || 0;
                  const { grade, status } = getDynamicGradeAndStatus(avg);
                  const isPass = status.toLowerCase() === 'pass';

                  return (
                    <tr key={item.studentId}>
                      <td className="px-2 py-1.5 border-r border-slate-100 font-bold">#{item.rank}</td>
                      <td className="px-2 py-1.5 border-r border-slate-100 text-slate-500">{item.studentId}</td>
                      <td className="px-2 py-1.5 border-r border-slate-100 font-bold text-slate-900">{item.studentName}</td>
                      <td className="px-2 py-1.5 border-r border-slate-100">{studentClass}</td>
                      <td className="px-2 py-1.5 border-r border-slate-100">{item.totalObtained} / {item.totalPossible}</td>
                      <td className="px-2 py-1.5 border-r border-slate-100 font-bold text-indigo-700">{avg}%</td>
                      <td className="px-2 py-1.5 border-r border-slate-100 font-black">{grade}</td>
                      <td className="px-2 py-1.5 font-black">
                        <span className={isPass ? 'text-emerald-700' : 'text-rose-700'}>{status}</span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="8" className="text-center py-6 text-slate-400">Lama helin wax xog ah.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StudentRanks;