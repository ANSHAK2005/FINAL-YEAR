import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  FaExclamationTriangle, FaPlus, FaFilter, FaCheckCircle, 
  FaHourglassHalf, FaTimesCircle, FaTrashAlt, FaTag, FaClock 
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function IncidentsPage() {
  const { user } = useAuth();
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Phishing');
  const [severity, setSeverity] = useState('High');
  const [description, setDescription] = useState('');
  const [evidence, setEvidence] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchIncidents = async () => {
    try {
      setLoading(true);
      const url = user?.role === 'admin' ? `${API_BASE}/incidents?all=true` : `${API_BASE}/incidents`;
      const res = await axios.get(url);
      setIncidents(res.data);
    } catch (err) {
      setError('Failed to load incident response tickets.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, [user]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title || !description) return;
    try {
      setSubmitting(true);
      const res = await axios.post(`${API_BASE}/incidents`, {
        title,
        category,
        severity,
        description,
        evidence
      });
      setIncidents([res.data, ...incidents]);
      setIsModalOpen(false);
      setTitle('');
      setDescription('');
      setEvidence('');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create incident.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await axios.put(`${API_BASE}/incidents/${id}`, { status: newStatus });
      setIncidents(incidents.map(i => (i._id || i.id) === id ? res.data : i));
    } catch (err) {
      alert('Failed to update incident status.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this incident record?')) return;
    try {
      await axios.delete(`${API_BASE}/incidents/${id}`);
      setIncidents(incidents.filter(i => (i._id || i.id) !== id));
    } catch (err) {
      alert('Failed to delete incident.');
    }
  };

  const filteredIncidents = incidents.filter(i => {
    if (statusFilter === 'All') return true;
    return i.status?.toLowerCase() === statusFilter.toLowerCase();
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <FaExclamationTriangle className="text-amber-400" />
            <span>Incident Response & Threat Tracking</span>
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Manage detected security events, phishing escalations, and remediation lifecycles.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-cyan-500/20 transition-all self-start sm:self-auto"
        >
          <FaPlus />
          <span>Report New Incident</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
        {['All', 'Open', 'Investigating', 'Resolved', 'Closed'].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              statusFilter === s
                ? 'bg-cyan-600 text-gray-950 font-bold'
                : 'bg-gray-900 text-gray-400 hover:bg-gray-800 hover:text-white border border-gray-800'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Incidents List */}
      <div className="space-y-4">
        {loading ? (
          <div className="p-12 text-center text-gray-400 bg-gray-900 border border-gray-800 rounded-2xl">
            <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-sm">Fetching security incident tickets...</p>
          </div>
        ) : filteredIncidents.length === 0 ? (
          <div className="p-12 text-center text-gray-500 bg-gray-900 border border-gray-800 rounded-2xl">
            <FaCheckCircle className="text-4xl text-emerald-500 mx-auto mb-3" />
            <p className="text-base font-semibold text-gray-300">No active incidents matching selected criteria</p>
            <p className="text-xs text-gray-500 mt-1">System queue is currently clear.</p>
          </div>
        ) : (
          filteredIncidents.map((incident) => {
            const incId = incident._id || incident.id;
            return (
              <div
                key={incId}
                className="p-5 bg-gray-900 border border-gray-800 rounded-2xl shadow-xl hover:border-gray-700 transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <span className={`px-2.5 py-0.5 rounded text-[11px] font-bold uppercase ${
                      incident.severity === 'Critical' ? 'bg-rose-950 text-rose-300 border border-rose-800' :
                      incident.severity === 'High' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                      incident.severity === 'Medium' ? 'bg-yellow-950 text-yellow-300 border border-yellow-800' :
                      'bg-blue-950 text-blue-300 border border-blue-800'
                    }`}>
                      {incident.severity}
                    </span>
                    <h3 className="font-bold text-white text-base">{incident.title}</h3>
                  </div>

                  {/* Status Dropdown */}
                  <div className="flex items-center gap-3">
                    <select
                      value={incident.status}
                      onChange={(e) => handleStatusChange(incId, e.target.value)}
                      className="px-2.5 py-1 bg-gray-950 border border-gray-700 rounded-lg text-xs font-semibold text-gray-200 focus:outline-none focus:border-cyan-500"
                    >
                      <option value="Open">Open</option>
                      <option value="Investigating">Investigating</option>
                      <option value="Resolved">Resolved</option>
                      <option value="Closed">Closed</option>
                    </select>
                    <button
                      onClick={() => handleDelete(incId)}
                      className="p-1.5 text-gray-500 hover:text-red-400 rounded hover:bg-gray-800 transition-colors"
                      title="Delete Incident"
                    >
                      <FaTrashAlt className="text-xs" />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-gray-300 mb-4 leading-relaxed">{incident.description}</p>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-gray-800 text-[11px] text-gray-500">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1 text-gray-400">
                      <FaTag className="text-cyan-400" />
                      <span>{incident.category}</span>
                    </span>
                    {incident.evidence && (
                      <span className="text-gray-400 truncate max-w-xs font-mono">
                        Artifact: {incident.evidence}
                      </span>
                    )}
                  </div>
                  <span className="flex items-center gap-1">
                    <FaClock />
                    <span>Reported {new Date(incident.createdAt).toLocaleDateString()}</span>
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create Incident Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <FaExclamationTriangle className="text-amber-400" />
              <span>Report Security Incident</span>
            </h2>

            <form onSubmit={handleCreate} className="space-y-4 text-xs">
              <div>
                <label className="block uppercase font-semibold text-gray-300 mb-1">Incident Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Unauthorized Credential Harvesting Page Detected"
                  className="w-full p-2.5 bg-gray-950 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-cyan-500 text-xs"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block uppercase font-semibold text-gray-300 mb-1">Threat Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full p-2.5 bg-gray-950 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-cyan-500 text-xs"
                  >
                    <option value="Phishing">Phishing Campaign</option>
                    <option value="Vulnerability">Web Vulnerability</option>
                    <option value="Configuration">Security Misconfiguration</option>
                    <option value="Authentication">Auth Bypass / Probe</option>
                    <option value="Other">Other Threat Event</option>
                  </select>
                </div>

                <div>
                  <label className="block uppercase font-semibold text-gray-300 mb-1">Severity Rating</label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value)}
                    className="w-full p-2.5 bg-gray-950 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-cyan-500 text-xs"
                  >
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block uppercase font-semibold text-gray-300 mb-1">Detailed Threat Summary</label>
                <textarea
                  rows="3"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide technical context, affected endpoints, and observable indicators of compromise (IoCs)..."
                  className="w-full p-2.5 bg-gray-950 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-cyan-500 text-xs"
                  required
                ></textarea>
              </div>

              <div>
                <label className="block uppercase font-semibold text-gray-300 mb-1">Evidence URL / Logs (Optional)</label>
                <input
                  type="text"
                  value={evidence}
                  onChange={(e) => setEvidence(e.target.value)}
                  placeholder="e.g. http://malicious-drop.com or server request log snippet"
                  className="w-full p-2.5 bg-gray-950 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-cyan-500 text-xs"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 text-gray-950 font-bold rounded-lg text-xs disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'File Ticket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
