import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const StudentModule = () => {
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate(); // ✅ U oggolow inuu dhex maro bogagga
  
  // State-ka Modal-ka (Enrollment)
  const [showModal, setShowModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedSubjects, setSelectedSubjects] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [resStudents, resSubjects] = await Promise.all([
        axios.get('http://localhost:5000/api/students'),
        axios.get('http://localhost:5000/api/subjects')
      ]);
      setStudents(resStudents.data);
      setSubjects(resSubjects.data);
      setLoading(false);
    } catch (error) {
      console.error("Cilad baa dhacday:", error);
      setLoading(false);
    }
  };

  // Function-ka isku xirka (Enrollment)
  const handleEnroll = async () => {
    try {
      await axios.post('http://localhost:5000/api/subjects/enroll', {
        studentId: selectedStudent.id,
        subjectIds: selectedSubjects
      });
      alert("Ardayga maadooyinka waa loogu daray! ✅");
      setShowModal(false);
      fetchData(); // Dib u soo aqri xogta si isbeddelka u muuqdo
    } catch (error) {
      alert("Cilad: " + error.message);
    }
  };

  if (loading) return <div className="p-10 text-center text-xl font-bold">Waa la soo raryaa... ⏳</div>;

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-extrabold text-blue-900 uppercase italic">Student Module</h1>
        
        {/* 💥 ISKU-DARRIDDA SAXDA AH: Badankii hadda wuxuu si toos ah kuu kaxaynayaa form-ka diiwaangelinta */}
        <button 
          onClick={() => navigate('/students')} 
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          + Register New Student
        </button>
      </div>

      {/* --- TABLE-KA ARDAYDA --- */}
      <div className="bg-white shadow-md rounded-xl overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-100 border-b">
            <tr>
              <th className="p-4 font-semibold text-gray-600">STUDENT INFO</th>
              <th className="p-4 font-semibold text-gray-600">CLASS</th>
              <th className="p-4 font-semibold text-gray-600">SUBJECTS</th>
              <th className="p-4 font-semibold text-gray-600 text-center">ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.id} className="border-b hover:bg-gray-50 transition">
                <td className="p-4">
                  <div className="font-bold text-gray-800">{student.firstName} {student.lastName}</div>
                  <div className="text-xs text-gray-500">{student.studentID}</div>
                </td>
                <td className="p-4">
                  <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-md text-sm font-medium">
                    {student.classInfo?.className || 'N/A'}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex flex-wrap gap-1">
                    {student.subjects?.map(sub => (
                      <span key={sub.id} className="bg-green-100 text-green-700 text-[10px] px-2 py-1 rounded-full border border-green-200">
                        {sub.subjectName}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="p-4 text-center">
                  <button 
                    onClick={() => { 
                      setSelectedStudent(student); 
                      setShowModal(true); 
                      // Haddii uu maadooyin lahaa, horay ugu calaamadee modal-ka dhexdiisa
                      setSelectedSubjects(student.subjects ? student.subjects.map(sub => sub.id) : []);
                    }}
                    className="bg-purple-100 text-purple-700 px-3 py-1 rounded hover:bg-purple-200 text-sm font-bold"
                  >
                    📚 Enroll Subjects
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* --- MODAL-KA ISKU-XIRKA (ENROLLMENT) --- */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white p-6 rounded-2xl shadow-2xl w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Enrollment: <span className="text-blue-600">{selectedStudent?.firstName}</span></h2>
            
            <label className="block text-sm font-medium text-gray-700 mb-2">Dooro Maadooyinka:</label>
            <div className="max-h-48 overflow-y-auto border rounded-lg p-3 mb-4">
              {subjects.map(subject => (
                <div key={subject.id} className="flex items-center mb-2">
                  <input 
                    type="checkbox"
                    id={subject.id}
                    className="mr-2 h-4 w-4 text-blue-600 cursor-pointer"
                    checked={selectedSubjects.includes(subject.id)}
                    onChange={(e) => {
                      if (e.target.checked) setSelectedSubjects([...selectedSubjects, subject.id]);
                      else setSelectedSubjects(selectedSubjects.filter(id => id !== subject.id));
                    }}
                  />
                  <label htmlFor={subject.id} className="text-sm text-gray-600 cursor-pointer select-none">
                    {subject.subjectName} ({subject.subjectCode})
                  </label>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-500 hover:text-gray-700">Cancel</button>
              <button onClick={handleEnroll} className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">Save Changes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentModule;