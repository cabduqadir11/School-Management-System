import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Clock, 
  Users, 
  AlertCircle 
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell 
} from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function FinancialDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchFinancialSummary();
  }, []);

  const fetchFinancialSummary = async () => {
    try {
      setLoading(true);
      setError(null);

      // 🔴 WAA HANKAN ISBEDDELKA SAXDA AH:
      // Endpoint-ku waa '/api/financial/summary' siday ku qoran tahay server.js
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/financial/summary', {
        headers: {
          Authorization: token ? `Bearer ${token}` : ''
        }
      });

      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err) {
      console.error("Error fetching financial data:", err);
      setError("Waa la waayay xogta maaliyadda. Hubi in server-ku kacsanyahay (Port 5000).");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-lg font-medium text-gray-600">Xogta maaliyadda ayaa la soo rarayaa...</div>;
  if (error) return <div className="p-8 text-center text-red-600 font-semibold bg-red-50 m-6 rounded-lg border border-red-200">{error}</div>;

  const { stats, monthlyTrends, categoryBreakdown, recentTransactions } = data || {};

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Financial Overview & Analytics</h1>

      {/* 1. Stat Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <StatCard title="Total Income" amount={stats?.totalIncome} icon={<TrendingUp className="text-green-600" />} color="bg-green-50" />
        <StatCard title="Total Expenses" amount={stats?.totalExpenses} icon={<TrendingDown className="text-red-600" />} color="bg-red-50" />
        <StatCard title="Net Profit" amount={stats?.netProfit} icon={<DollarSign className="text-blue-600" />} color="bg-blue-50" />
        <StatCard title="Pending Fees" amount={stats?.pendingFees} icon={<AlertCircle className="text-yellow-600" />} color="bg-yellow-50" />
        <StatCard title="Salaries Paid" amount={stats?.salariesPaid} icon={<Users className="text-purple-600" />} color="bg-purple-50" />
        <StatCard title="Today's Income" amount={stats?.dailyIncome} icon={<Clock className="text-indigo-600" />} color="bg-indigo-50" />
      </div>

      {/* 2. Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Income vs Expense Trends</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="Income" fill="#10B981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Expense" fill="#EF4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Expense Breakdown</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryBreakdown}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name }) => name}
                >
                  {categoryBreakdown?.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 3. Recent Transactions Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">Recent Financial Activity</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 text-gray-700 uppercase text-xs">
              <tr>
                <th className="py-3 px-4">Title</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Amount ($)</th>
                <th className="py-3 px-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentTransactions && recentTransactions.length > 0 ? (
                recentTransactions.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 transition">
                    <td className="py-3 px-4 font-medium text-gray-800">{item.title}</td>
                    <td className="py-3 px-4">{item.category}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 text-xs rounded-full font-semibold ${
                        item.type === 'INCOME' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {item.type}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold">${parseFloat(item.amount).toLocaleString()}</td>
                    <td className="py-3 px-4">{new Date(item.date).toLocaleDateString()}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center py-4 text-gray-400">Wax dhaqdhaqaaq maaliyadeed ah weli ma jiraan.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, amount, icon, color }) {
  return (
    <div className={`p-4 rounded-xl border border-gray-100 shadow-sm ${color} flex flex-col justify-between`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-gray-500">{title}</span>
        <div className="p-2 rounded-lg bg-white shadow-xs">{icon}</div>
      </div>
      <div className="text-xl font-bold text-gray-800">
        ${amount !== undefined && amount !== null ? parseFloat(amount).toLocaleString() : '0'}
      </div>
    </div>
  );
}