import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  FaHistory, FaSearch, FaFilter, FaTrashAlt, FaFileAlt, 
  FaShieldAlt, FaExternalLinkAlt, FaCheckCircle, FaExclamationTriangle 
} from 'react-icons/fa';
import ReportModal from '../components/ReportModal';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function ScanHistory() {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [riskFilter, setRiskFilter] = useState('All');
  const [selectedScan, setSelectedScan] = useState(null);

  const fetchScans = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE}/scans`);
      setScans(res.data);
    } catch (err) {
      setError('Failed to fetch scan history records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScans();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this scan record and associated findings?')) return;
    try {
      await axios.delete(`${API_BASE}/scans/${id}`);
      setScans(scans.filter(s => (s._id || s.id) !== id));
    } catch (err) {
      alert('Failed to delete scan record.');
    }
  };

  const filteredScans = scans.filter((scan) => {
    const matchesSearch = scan.url.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRisk = riskFilter === 'All' || scan.riskLevel?.toLowerCase() === riskFilter.toLowerCase();
    return matchesSearch && matchesRisk;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <FaHistory className="text-cyan-400" />
            <span>Audit & Scan History</span>
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Historical log of all automated security scans and vulnerability assessments.
          </p>
        </div>
        <button
          onClick={fetchScans}
          className="self-start sm:self-auto px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-semibold rounded-lg border border-gray-700 transition-colors"
        >
          Refresh Log
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4 mb-6 flex flex-col sm:flex-row gap-4 items-center justify-between shadow-xl">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
            <FaSearch />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by target URL..."
            className="w-full pl-9 pr-4 py-2 bg-gray-950 border border-gray-700 rounded-xl text-white placeholder-gray-500 text-xs focus:outline-none focus:border-cyan-500"
          />
        </div>

        {/* Risk Filter */}
        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          <span className="text-xs text-gray-400 flex items-center gap-1">
            <FaFilter /> Risk:
          </span>
          {['All', 'Low', 'Medium', 'High', 'Critical'].map((r) => (
            <button
              key={r}
              onClick={() => setRiskFilter(r)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                riskFilter === r
                  ? 'bg-cyan-600 text-gray-950 font-bold'
                  : 'bg-gray-800 text-gray-400 hover:text-white'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* History Table */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl shadow-xl overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-gray-400">
            <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-sm">Loading security audit records...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center text-rose-400 text-sm">{error}</div>
        ) : filteredScans.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <FaHistory className="text-4xl mx-auto mb-3 text-gray-600" />
            <p className="text-base font-semibold text-gray-300">No matching scan history records found</p>
            <p className="text-xs text-gray-500 mt-1">Run an audit in the URL Scanner to generate records.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-950/80 border-b border-gray-800 text-gray-400 uppercase text-[11px] tracking-wider">
                  <th className="py-3.5 px-4 font-semibold">Target URL</th>
                  <th className="py-3.5 px-4 font-semibold">Scan Date</th>
                  <th className="py-3.5 px-4 font-semibold">Security Score</th>
                  <th className="py-3.5 px-4 font-semibold">Risk Posture</th>
                  <th className="py-3.5 px-4 font-semibold">Findings</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {filteredScans.map((scan) => {
                  const scanId = scan._id || scan.id;
                  const findingsCount = scan.findings?.length || 0;
                  return (
                    <tr key={scanId} className="hover:bg-gray-800/40 transition-colors">
                      <td className="py-3.5 px-4 font-medium text-white max-w-xs truncate">
                        <span className="break-all">{scan.url}</span>
                      </td>
                      <td className="py-3.5 px-4 text-gray-400 whitespace-nowrap">
                        {new Date(scan.createdAt).toLocaleDateString()} {new Date(scan.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="py-3.5 px-4 font-bold">
                        <span className={
                          scan.score >= 80 ? 'text-emerald-400' :
                          scan.score >= 50 ? 'text-amber-400' : 'text-rose-400'
                        }>
                          {scan.score}/100
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          scan.riskLevel === 'Low' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' :
                          scan.riskLevel === 'Medium' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                          'bg-rose-950 text-rose-300 border border-rose-800'
                        }`}>
                          {scan.riskLevel}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-gray-300">
                        {findingsCount} {findingsCount === 1 ? 'issue' : 'issues'}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                        <button
                          onClick={() => setSelectedScan(scan)}
                          className="px-2.5 py-1 bg-cyan-950 hover:bg-cyan-900 border border-cyan-800 text-cyan-300 rounded text-xs font-medium transition-colors"
                        >
                          View Report
                        </button>
                        <button
                          onClick={() => handleDelete(scanId)}
                          className="px-2.5 py-1 bg-red-950/40 hover:bg-red-900/50 border border-red-800/40 text-red-400 rounded text-xs transition-colors"
                          title="Delete record"
                        >
                          <FaTrashAlt />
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

      {/* Report Modal */}
      {selectedScan && (
        <ReportModal scan={selectedScan} onClose={() => setSelectedScan(null)} />
      )}
    </div>
  );
}
