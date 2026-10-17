import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  FaUserShield, FaUsers, FaShieldAlt, FaExclamationTriangle, 
  FaBug, FaTrashAlt, FaCheck, FaTimes, FaSearch 
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import ReportModal from '../components/ReportModal';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function AdminPanel() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [scans, setScans] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [activeTab, setActiveTab] = useState('users');
  const [loading, setLoading] = useState(true);
  const [selectedScan, setSelectedScan] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, usersRes, scansRes, incsRes] = await Promise.all([
        axios.get(`${API_BASE}/admin/stats`),
        axios.get(`${API_BASE}/admin/users`),
        axios.get(`${API_BASE}/admin/scans`),
        axios.get(`${API_BASE}/admin/incidents`)
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
      setScans(scansRes.data);
      setIncidents(incsRes.data);
    } catch (err) {
      console.error('Failed to fetch admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRoleToggle = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    try {
      await axios.put(`${API_BASE}/admin/users/${userId}/role`, { role: newRole });
      setUsers(users.map(u => (u._id || u.id) === userId ? { ...u, role: newRole } : u));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update role.');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user account?')) return;
    try {
      await axios.delete(`${API_BASE}/admin/users/${userId}`);
      setUsers(users.filter(u => (u._id || u.id) !== userId));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete user.');
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <FaUserShield className="text-5xl text-rose-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-white">Administrative Access Restricted</h2>
        <p className="text-sm text-gray-400 mt-2">
          Your account is logged in as a standard Security Analyst. Administrative privileges are required.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <FaUserShield className="text-amber-400" />
            <span>CyberShield System Administration Console</span>
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Global telemetry, user access control, and cross-organization vulnerability audits.
          </p>
        </div>
        <button
          onClick={fetchData}
          className="self-start sm:self-auto px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-semibold rounded-lg border border-gray-700"
        >
          Refresh Telemetry
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="p-4 bg-gray-900 border border-gray-800 rounded-2xl shadow-xl">
          <p className="text-xs uppercase font-semibold text-gray-400">Total Users</p>
          <p className="text-2xl font-bold text-white mt-1">{stats?.users ?? 0}</p>
        </div>
        <div className="p-4 bg-gray-900 border border-gray-800 rounded-2xl shadow-xl">
          <p className="text-xs uppercase font-semibold text-gray-400">Total Scans</p>
          <p className="text-2xl font-bold text-cyan-400 mt-1">{stats?.scans ?? 0}</p>
        </div>
        <div className="p-4 bg-gray-900 border border-gray-800 rounded-2xl shadow-xl">
          <p className="text-xs uppercase font-semibold text-gray-400">Open Incidents</p>
          <p className="text-2xl font-bold text-amber-400 mt-1">{stats?.openIncidents ?? 0}</p>
        </div>
        <div className="p-4 bg-gray-900 border border-gray-800 rounded-2xl shadow-xl">
          <p className="text-xs uppercase font-semibold text-gray-400">Avg Posture Score</p>
          <p className="text-2xl font-bold text-emerald-400 mt-1">{stats?.averageScore ?? 100}/100</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 mb-6 border-b border-gray-800 pb-3">
        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'users' ? 'bg-cyan-600 text-gray-950 shadow-md shadow-cyan-500/20' : 'bg-gray-900 text-gray-400 hover:text-white'
          }`}
        >
          User Accounts ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('scans')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'scans' ? 'bg-cyan-600 text-gray-950 shadow-md shadow-cyan-500/20' : 'bg-gray-900 text-gray-400 hover:text-white'
          }`}
        >
          System-Wide Scans ({scans.length})
        </button>
        <button
          onClick={() => setActiveTab('incidents')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'incidents' ? 'bg-cyan-600 text-gray-950 shadow-md shadow-cyan-500/20' : 'bg-gray-900 text-gray-400 hover:text-white'
          }`}
        >
          Global Incidents ({incidents.length})
        </button>
      </div>

      {/* Tab 1: Users */}
      {activeTab === 'users' && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-950 border-b border-gray-800 text-gray-400 uppercase text-[11px]">
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Email Address</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Joined Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {users.map((u) => {
                  const uid = u._id || u.id;
                  const isCurrent = uid === (user._id || user.id);
                  return (
                    <tr key={uid} className="hover:bg-gray-800/40">
                      <td className="py-3 px-4 font-bold text-white flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-cyan-700 flex items-center justify-center text-[10px] text-white uppercase">
                          {u.username.charAt(0)}
                        </div>
                        <span>{u.username}</span>
                        {isCurrent && <span className="text-[10px] text-cyan-400 font-normal">(You)</span>}
                      </td>
                      <td className="py-3 px-4 text-gray-300 font-mono">{u.email}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          u.role === 'admin' ? 'bg-amber-950 text-amber-300 border border-amber-800' : 'bg-gray-800 text-gray-300'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-400">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <button
                          onClick={() => handleRoleToggle(uid, u.role)}
                          className="px-2.5 py-1 bg-gray-800 hover:bg-gray-700 text-gray-200 rounded text-xs transition-colors"
                        >
                          {u.role === 'admin' ? 'Demote to Analyst' : 'Promote to Admin'}
                        </button>
                        {!isCurrent && (
                          <button
                            onClick={() => handleDeleteUser(uid)}
                            className="px-2.5 py-1 bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-800/40 rounded text-xs transition-colors"
                            title="Delete User"
                          >
                            <FaTrashAlt />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Scans */}
      {activeTab === 'scans' && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-950 border-b border-gray-800 text-gray-400 uppercase text-[11px]">
                  <th className="py-3 px-4">Audited URL</th>
                  <th className="py-3 px-4">Score</th>
                  <th className="py-3 px-4">Risk Rating</th>
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {scans.map((s) => (
                  <tr key={s._id || s.id} className="hover:bg-gray-800/40">
                    <td className="py-3 px-4 font-mono text-cyan-300 max-w-xs truncate">{s.url}</td>
                    <td className="py-3 px-4 font-bold text-white">{s.score}/100</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        s.riskLevel === 'Low' ? 'bg-emerald-950 text-emerald-300' : 'bg-rose-950 text-rose-300'
                      }`}>
                        {s.riskLevel}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-400">{s.user?.username || 'Analyst'}</td>
                    <td className="py-3 px-4 text-gray-400">{new Date(s.createdAt).toLocaleDateString()}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setSelectedScan(s)}
                        className="px-2.5 py-1 bg-cyan-950 hover:bg-cyan-900 border border-cyan-800 text-cyan-300 rounded text-xs"
                      >
                        Audit Report
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Incidents */}
      {activeTab === 'incidents' && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-950 border-b border-gray-800 text-gray-400 uppercase text-[11px]">
                  <th className="py-3 px-4">Incident Title</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Severity</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Reported By</th>
                  <th className="py-3 px-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {incidents.map((i) => (
                  <tr key={i._id || i.id} className="hover:bg-gray-800/40">
                    <td className="py-3 px-4 font-semibold text-white">{i.title}</td>
                    <td className="py-3 px-4 text-gray-400">{i.category}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-950 text-amber-300">
                        {i.severity}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-cyan-400">{i.status}</td>
                    <td className="py-3 px-4 text-gray-400">{i.user?.username || 'Analyst'}</td>
                    <td className="py-3 px-4 text-gray-400">{new Date(i.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedScan && (
        <ReportModal scan={selectedScan} onClose={() => setSelectedScan(null)} />
      )}
    </div>
  );
}
