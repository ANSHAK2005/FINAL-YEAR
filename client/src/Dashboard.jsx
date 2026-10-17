import React from 'react';
import { Link } from 'react-router-dom';
import { FaShieldAlt, FaBug, FaExclamationTriangle, FaListAlt, FaUserShield } from 'react-icons/fa';

function Dashboard() {
  return (
    <div className="min-h-screen bg-gray-900 text-white flex">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-800 p-6 flex flex-col hidden md:flex">
        <h1 className="text-2xl font-bold text-blue-500 mb-8 flex items-center gap-2">
          <FaShieldAlt /> CyberShield
        </h1>
        <nav className="flex flex-col gap-4">
          <Link to="/dashboard" className="p-2 bg-gray-700 rounded hover:bg-gray-600">Dashboard</Link>
          <Link to="/scanner" className="p-2 hover:bg-gray-700 rounded">URL Scanner</Link>
          <Link to="/incidents" className="p-2 hover:bg-gray-700 rounded">Incidents</Link>
          <Link to="/reports" className="p-2 hover:bg-gray-700 rounded">Reports</Link>
          <Link to="/profile" className="p-2 hover:bg-gray-700 rounded">Profile</Link>
          <Link to="/admin" className="p-2 text-yellow-500 hover:bg-gray-700 rounded flex items-center gap-2">
            <FaUserShield /> Admin Panel
          </Link>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="flex justify-between items-center mb-8 border-b border-gray-800 pb-4">
          <h2 className="text-3xl font-bold">Security Dashboard</h2>
          <div className="flex gap-4 items-center">
             <span className="bg-green-600 px-3 py-1 rounded text-sm">System Healthy</span>
             <Link to="/profile" className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center font-bold">U</Link>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard icon={<FaListAlt />} title="Total Scans" value="142" />
          <StatCard icon={<FaBug />} title="Total Findings" value="38" color="text-yellow-500" />
          <StatCard icon={<FaExclamationTriangle />} title="Critical Findings" value="5" color="text-red-500" />
          <StatCard icon={<FaShieldAlt />} title="Avg Security Score" value="76/100" color="text-green-500" />
        </div>

        {/* Charts and Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-gray-800 p-6 rounded-lg">
             <h3 className="text-xl font-bold mb-4">Recent Scans</h3>
             <table className="w-full text-left border-collapse">
               <thead>
                 <tr className="border-b border-gray-700">
                   <th className="py-2">URL</th>
                   <th>Score</th>
                   <th>Risk</th>
                 </tr>
               </thead>
               <tbody>
                 <tr className="border-b border-gray-700">
                   <td className="py-2">example.com</td>
                   <td className="text-green-500">92</td>
                   <td>Low</td>
                 </tr>
                 <tr className="border-b border-gray-700">
                   <td className="py-2">test-site.org</td>
                   <td className="text-red-500">45</td>
                   <td>High</td>
                 </tr>
               </tbody>
             </table>
          </div>
          
          <div className="bg-gray-800 p-6 rounded-lg">
             <h3 className="text-xl font-bold mb-4">Security Posture Trend</h3>
             <div className="h-48 bg-gray-700 rounded flex items-center justify-center text-gray-400">
               [Chart Visualization Placeholder]
             </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({ icon, title, value, color="text-blue-500" }) {
  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-lg flex items-center gap-4 border border-gray-700 hover:border-blue-500 transition-colors">
      <div className={`text-4xl ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-gray-400 text-sm">{title}</p>
        <p className="text-2xl font-bold">{value}</p>
      </div>
    </div>
  );
}

export default Dashboard;
