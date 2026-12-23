import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Users, GraduationCap, School, LayoutDashboard, Settings, LogOut,
  UserCheck, Wallet, BookOpen, ClipboardCheck, Calendar, FileText, 
  ShieldCheck, MessageSquare, Briefcase, BarChart3, UserPlus, User,
  Layers, CheckSquare, Award // 🟢 Icons-ka cusub ee exam-ka iyo marks-ka
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom'; 
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const Dashboard = () => {
  const [stats, setStats] = useState({ 
    students: 0, 
    teachers: 0, 
    classes: 0, 
    subjects: 0, 
    Parents: 0, 
    User: 0 
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Axios Authorization Config
  const getAxiosConfig = () => {
    const token = localStorage.getItem('token');
    return {
      headers: { Authorization: `Bearer ${token ? token.replace(/"/g, '') : ''}` }
    };
  };

  const fetchStats = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/stats/dashboard-summary', getAxiosConfig());
      if (res.data) {
        setStats(res.data);
      }
    } catch (err) { 
      console.error("Stats fetch error:", err); 
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem('token')) { 
      navigate('/'); 
    } else {
      fetchStats();
    }
  }, [navigate]);

  const handleLogout = () => {
    if (window.confirm("Ma hubtaa inaad rabto inaad ka baxdo?")) {
      localStorage.clear();
      navigate('/');
    }
  };

  const chartData = [
    { name: 'Arday', value: Number(stats.students) || 0 },
    { name: 'Macallimiin', value: Number(stats.teachers) || 0 },
    { name: 'Fasallo', value: Number(stats.classes) || 0 },
  ];

  const COLORS = ['#3b82f6', '#22c55e', '#f59e0b'];

  const NavItem = ({ to, icon, label }) => (
    <Link to={to} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-slate-800 transition-all text-slate-400 hover:text-white group">
      <span className="text-slate-500 group-hover:text-blue-400 transition-colors">{icon}</span>
      <span className="text-sm font-medium">{label}</span>
    </Link>
  );

  const SectionHeader = ({ label }) => (
    <p className="text-slate-600 text-[10px] uppercase font-bold mt-6 mb-2 ml-2 tracking-widest">{label}</p>
  );

  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
      
      {/* --- SIDEBAR --- */}
      <div className="w-72 bg-slate-900 text-white flex flex-col p-5 shadow-2xl overflow-y-auto custom-scrollbar">
        <div className="flex items-center gap-3 mb-8 px-2">
          <div className="bg-blue-600 p-2 rounded-lg">
            <School size={24} className="text-white" />
          </div>
          <h2 className="text-xl font-black text-white tracking-tight italic">AL-HALIM<span className="text-blue-400 font-normal ml-1"> SCHOOL</span></h2>
        </div>
        
        <nav className="flex-1 pr-2">
          <SectionHeader label="Home" />
          <NavItem to="/dashboard" icon={<LayoutDashboard size={18}/>} label="Dashboard Overview" />

          <SectionHeader label="User Management" />
          <NavItem to="/students" icon={<Users size={18}/>} label="Student Registration" />
          <NavItem to="/teachers" icon={<GraduationCap size={18}/>} label="Teacher Registration" />
          <NavItem to="/parents" icon={<UserCheck size={18}/>} label="Parent Registration" />
          <NavItem to="/user-management" icon={<Settings size={18}/>} label="User Management" />

          {/* ACADEMIC SECTION */}
          <SectionHeader label="Academic" />
          <NavItem to="/classes" icon={<School size={18}/>} label="Class & Sections" />
          <NavItem to="/subjects" icon={<BookOpen size={18}/>} label="Assign Subjects" />
          <NavItem to="/subject-registration" icon={<UserPlus size={18}/>} label="Subject Registration" />
          <NavItem to="/add-routine" icon={<Calendar size={18}/>} label="Class Routine" />
          
          {/* ATTENDANCE */}
          <SectionHeader label="Attendance Control" />
          <NavItem to="/attendance" icon={<ClipboardCheck size={18}/>} label="Attendance" />

          {/* FINANCE SECTION */}
          <SectionHeader label="Finance" />
          <NavItem to="/student-fees" icon={<Wallet size={18}/>} label="Student Fees" />
          <NavItem to="/fees-report" icon={<FileText size={18}/>} label="Fees Report" />
          <NavItem to="/transactions" icon={<Briefcase size={18}/>} label="Income & Expenses" />
          <NavItem to="/accountant" icon={<BarChart3 size={18}/>} label="Accountant Panel" />

          {/* EXAMINATION SECTION (🟢 LAGU SOO DARAY) */}
          <SectionHeader label="Examination Management" />
          <NavItem to="/examination" icon={<FileText size={18}/>} label="Great Exam (Terms)" />
          <NavItem to="/exam-rooms" icon={<Layers size={18}/>} label="Exam Rooms" />
          <NavItem to="/exam-room-adjustment" icon={<CheckSquare size={18}/>} label="Room Adjustment" />

          {/* MARKS & GRADING (🟢 LAGU SOO DARAY) */}
          <SectionHeader label="Marks & Grading" />
          <NavItem to="/marks" icon={<ShieldCheck size={18}/>} label="Marks Register" />
          <NavItem to="/student-rank" icon={<Award size={18}/>} label="Student Rank" />
          <NavItem to="/grade-setup" icon={<Award size={18}/>} label="Grade Set Up" />
          <NavItem to="/assignments" icon={<FileText size={18}/>} label="Assignments" />

          {/* COMMUNICATION */}
          <SectionHeader label="Communication & Events" />
          <NavItem to="/messages" icon={<MessageSquare size={18}/>} label="Messages" />
          <NavItem to="/events" icon={<Calendar size={18}/>} label="Events" />

          {/* SYSTEM */}
          <SectionHeader label="System" />
          <NavItem to="/reports" icon={<FileText size={18}/>} label="System Reports" />
          <NavItem to="/administration" icon={<Settings size={18}/>} label="Administration" />
        </nav>
        
        <button onClick={handleLogout} className="flex items-center gap-3 p-4 text-red-400 hover:bg-red-500/10 rounded-xl transition-all mt-8 border border-transparent hover:border-red-500/20 sticky bottom-0 bg-slate-900 cursor-pointer">
          <LogOut size={20} /> <span className="font-semibold">Logout System</span>
        </button>
      </div>

      {/* --- MAIN CONTENT --- */}
      <div className="flex-1 p-8 overflow-y-auto">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">System Overview</h1>
            <p className="text-slate-500 mt-1">
              Today is {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="flex gap-4">
            <div className="bg-white p-3 rounded-xl shadow-sm border border-slate-100 flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">AD</div>
              <div>
                <p className="text-xs font-bold text-slate-800 uppercase">Admin User</p>
                <p className="text-[10px] text-green-500 font-medium italic">Online Now</p>
              </div>
            </div>
          </div>
        </header>

        {/* --- STATS CARDS --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <StatCard title="Total Students" value={loading ? '...' : stats.students} icon={<Users />} color="blue" />
          <StatCard title="Total Teachers" value={loading ? '...' : stats.teachers} icon={<GraduationCap />} color="green" />
          <StatCard title="Total Classes" value={loading ? '...' : stats.classes} icon={<School />} color="amber" />
          <StatCard title="Avg Attendance" value="94%" icon={<UserCheck />} color="purple" />
          <StatCard title="Total Subjects" value={loading ? '...' : stats.subjects || 0} icon={<BookOpen />} color="purple" />
          <StatCard title="Total Parents" value={loading ? '...' : stats.Parents || 0} icon={<UserCheck />} color="green" />
          <StatCard title="Total Users" value={loading ? '...' : stats.User || 0} icon={<User />} color="amber" />
        </div>

        {/* --- CHARTS SECTION --- */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-slate-800 tracking-tight uppercase">Overview Chart</h3>
              <select className="text-xs bg-slate-50 border-none rounded-lg p-2 outline-none font-bold text-slate-500">
                <option>Academic Session 2026</option>
              </select>
            </div>
            
            <div className="w-full h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                  <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)'}} />
                  <Bar dataKey="value" radius={[10, 10, 0, 0]} barSize={50}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* RECENT ACTIVITY */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 mb-6 uppercase tracking-widest text-slate-400">System Activity</h3>
            <div className="space-y-6">
              <ActivityItem label="New Student Registered" time="2 mins ago" />
              <ActivityItem label="Attendance Marked: Grade 10" time="1 hour ago" />
              <ActivityItem label="Fee Invoice Generated" time="3 hours ago" />
              <ActivityItem label="Exam Schedule Updated" time="Yesterday" />
            </div>
            <button className="w-full mt-8 py-3 bg-slate-50 text-slate-600 rounded-xl text-sm font-bold hover:bg-blue-50 hover:text-blue-600 transition-all cursor-pointer">
              View All Logs
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, color }) => {
  const colors = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    amber: 'bg-amber-50 text-amber-600',
    purple: 'bg-purple-50 text-purple-600'
  };
  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-all group">
      <div className="flex justify-between items-center mb-4">
        <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">{title}</p>
        <div className={`p-3 rounded-2xl transition-transform group-hover:scale-110 ${colors[color]}`}>{icon}</div>
      </div>
      <p className="text-3xl font-black text-slate-800 tracking-tight">{value}</p>
    </div>
  );
};

const ActivityItem = ({ label, time }) => (
  <div className="flex items-start gap-4">
    <div className="mt-1.5 w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]"></div>
    <div>
      <p className="text-sm font-bold text-slate-700">{label}</p>
      <p className="text-[10px] text-slate-400 font-medium">{time}</p>
    </div>
  </div>
);

export default Dashboard;