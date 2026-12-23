import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import StudentModule from './components/StudentModule';
import Students from './pages/Students';
import Parents from './pages/Parents';
import StudentProfile from './pages/StudentProfile';
import Teachers from './pages/Teachers';
import Classes from './pages/Classes';
import ClassRoutineForm from './pages/ClassRoutineForm.jsx';
import AssignSubjectPage from './pages/AssignSubjectPage';
import AssignmentPage from './pages/AssignmentPage';
import Subjects from './pages/subjects';
import AttendanceManagement from './pages/AttendanceManagement';
import UserManagement from './pages/UserManagement';

// FINANCE MODULES
import StudentFees from './pages/StudentFees';
import FeesReport from './pages/FeesReport';
import IncomeExpenses from './pages/IncomeExpenses';
import AccountantPanel from './pages/AccountantPanel';

// EXAMINATION MODULE
import ExamManagement from './pages/ExamManagement';
import ExamRooms from './pages/ExamRooms';
import ExamRoomAdjustment from './pages/ExamRoomAdjustment';
import MarksRegister from './pages/MarksRegister';
import GradeSetup from './pages/GradeSetup';
import StudentRank from './pages/StudentRank';
import StudentDashboard from './pages/StudentDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import TeacherClassAttendance from './pages/TeacherClassAttendance';

// MESSAGES MODULE
import MessagesModule from './pages/MessagesModule';

// EVENTS MODULE
import EventsModule from './pages/EventsModule';

// REPORTS MODULE
import ReportsModule from './pages/ReportsModule';

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(err) {
    console.error('App ErrorBoundary:', err);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
          <h2 className="text-lg font-bold text-slate-800">Cilad yar ayaa dhacday</h2>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false });
              window.location.replace('/teacher-dashboard');
            }}
            className="mt-4 bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-bold cursor-pointer"
          >
            Ku noqo Teacher Dashboard
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  return (
    <AppErrorBoundary>
      <Router>
        <div className="App">
          <Routes>
            {/* --- Home & Main Panels --- */}
            <Route path="/" element={<Login />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />} />

            {/* --- Student Management Module --- */}
            <Route path="/student-module" element={<StudentModule />} />
            <Route path="/students" element={<Students />} />
            <Route path="/student-profile/:id" element={<StudentProfile />} />

            {/* --- Subject Management Module --- */}
            <Route path="/subject-registration" element={<Subjects />} />
            <Route path="/subjects" element={<AssignSubjectPage />} />

            {/* --- Teacher Management Module (Hal fayl oo kaliya: Teachers.jsx) --- */}
            <Route path="/teachers" element={<Teachers initialView="list" />} />
            <Route path="/teachers/add" element={<Teachers initialView="form" />} />
            <Route path="/teachers/edit/:id" element={<Teachers initialView="form" />} />

            {/* --- Core Modules --- */}
            <Route path="/classes" element={<Classes />} />
            <Route path="/parents" element={<Parents />} />
            <Route path="/add-routine" element={<ClassRoutineForm />} />

            {/* --- Additional Modules --- */}
            <Route path="/assign-subject" element={<AssignSubjectPage />} />
            <Route path="/assignments" element={<AssignmentPage />} />

            {/* --- User Management Dashboard --- */}
            <Route path="/user-management" element={<UserManagement />} />

            {/* --- Attendance Control --- */}
            <Route path="/attendance" element={<AttendanceManagement />} />

            {/* FINANCE MODULE ROUTES */}
            <Route path="/student-fees" element={<StudentFees />} />
            <Route path="/fees-report" element={<FeesReport />} />
            <Route path="/income-expenses" element={<IncomeExpenses />} />
            <Route path="/transactions" element={<IncomeExpenses />} />

            {/* ACCOUNTANT PANEL ROUTES */}
            <Route path="/accountant" element={<AccountantPanel />} />
            <Route path="/accountant-panel" element={<AccountantPanel />} />

            {/* EXAMINATION MODULE ROUTES */}
            <Route path="/examination" element={<ExamManagement />} />
            <Route path="/exam-rooms" element={<ExamRooms />} />
            <Route path="/exam-room-adjustment" element={<ExamRoomAdjustment />} />
            <Route path="/marks" element={<MarksRegister />} />
            <Route path="/grade-setup" element={<GradeSetup />} />
            <Route path="/student-rank" element={<StudentRank />} />
            <Route path="/student-ranks" element={<StudentRank />} />

            {/* MESSAGES MODULE ROUTES */}
            <Route path="/messages" element={<MessagesModule />} />
            <Route path="/messages-module" element={<MessagesModule />} />

            {/* EVENTS MODULE ROUTES */}
            <Route path="/events" element={<EventsModule />} />
            <Route path="/events-module" element={<EventsModule />} />

            {/* REPORTS MODULE ROUTES */}
            <Route path="/reports" element={<ReportsModule />} />
            <Route path="/reports-module" element={<ReportsModule />} />

            <Route path="/student-dashboard" element={<StudentDashboard />} />
            <Route path="/teacher-dashboard" element={<TeacherDashboard />} />
            <Route path="/teacher/class/:classId/attendance" element={<TeacherClassAttendance />} />

            {/* Fallback: ka hortagga bog cad */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </div>
      </Router>
    </AppErrorBoundary>
  );
}

export default App;