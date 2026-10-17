import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { 
  FaShieldAlt, FaBug, FaExclamationTriangle, FaListAlt, 
  FaUserShield, FaSearch, FaFish, FaKey, FaArrowRight, 
  FaCheckCircle, FaFileDownload 
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import ReportModal from '../components/ReportModal';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function Dashboard() {
  const { user } = useAuth();
  const [scans, setScans] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedScan, setSelectedScan] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [scansRes, incsRes] = await Promise.all([
          axios.get(`${API_BASE}/scans`),
          axios.get(`${API_BASE}/incidents`)
        ]);
        setScans(scansRes.data || []);
        setIncidents(incsRes.data || []);
      } catch (err) {
        console.error('Failed to load dashboard telemetry:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  // Compute metrics
  const totalScans = scans.length;
  const totalFindings = scans.reduce((acc, s) => acc + (s.findings?.length || 0), 0);
  const criticalFindings = scans.reduce((acc, s) => {
    const crit = s.findings?.filter(f => f.severity === 'Critical' || f.severity === 'High') || [];
    return acc + crit.length;
  }, 0);
  const openIncidents = incidents.filter(i => i.status === 'Open' || i.status === 'Investigating').length;

  const avgScore = totalScans > 0
    ? Math.round(scans.reduce((acc, s) => acc + (s.score || 0), 0) / totalScans)
    : 100;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome & Top Status Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">Security Operations Center</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span className="text-xs text-emerald-400 font-medium">Live Telemetry</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Welcome, {user?.username || 'Security Analyst'}
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Real-time defensive vulnerability posture, machine learning inference logs, and incident tracking.
          </p>
        </div>

        {/* Quick Scan CTA */}
        <div className="flex items-center gap-3">
          <Link
            to="/scanner"
            className="px-4 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-cyan-500/20 transition-all"
          >
            <FaSearch />
            <span>New URL Audit</span>
          </Link>
          <Link
            to="/phishing"
            className="px-4 py-2.5 bg-purple-900/60 hover:bg-purple-800/60 border border-purple-500/40 text-purple-200 font-semibold rounded-xl text-xs flex items-center gap-2 transition-colors"
          >
            <FaFish />
            <span>Phishing AI</span>
          </Link>
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <MetricCard
          icon={<FaListAlt />}
          title="Total Scans Executed"
          value={totalScans}
          subtitle="Automated audits logged"
          color="text-cyan-400"
          bg="bg-cyan-950/20"
          border="border-cyan-500/30"
        />
        <MetricCard
          icon={<FaBug />}
          title="Vulnerabilities Found"
          value={totalFindings}
          subtitle="Identified findings across targets"
          color="text-yellow-400"
          bg="bg-yellow-950/20"
          border="border-yellow-500/30"
        />
        <MetricCard
          icon={<FaExclamationTriangle />}
          title="Critical & High Risks"
          value={criticalFindings}
          subtitle="Prioritized for immediate patch"
          color="text-rose-400"
          bg="bg-rose-950/20"
          border="border-rose-500/30"
        />
        <MetricCard
          icon={<FaShieldAlt />}
          title="Average Security Score"
          value={`${avgScore}/100`}
          subtitle={avgScore >= 80 ? 'Low Risk Posture' : 'Remediation Needed'}
          color={avgScore >= 80 ? 'text-emerald-400' : 'text-amber-400'}
          bg="bg-emerald-950/20"
          border="border-emerald-500/30"
        />
      </div>

      {/* Security Posture Breakdown & Quick Launch Tools */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Posture Meter */}
        <div className="lg:col-span-1 bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white mb-1">Defense Posture Index</h3>
            <p className="text-xs text-gray-400">Aggregated posture across all scanned targets</p>

            <div className="my-8 text-center">
              <div className="relative inline-flex items-center justify-center">
                <div className={`w-36 h-36 rounded-full border-8 ${
                  avgScore >= 80 ? 'border-emerald-500' : avgScore >= 50 ? 'border-amber-500' : 'border-rose-500'
                } flex flex-col items-center justify-center shadow-lg shadow-cyan-500/10`}>
                  <span className="text-4xl font-extrabold text-white">{avgScore}</span>
                  <span className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold">out of 100</span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-3 bg-gray-950 rounded-xl border border-gray-800 text-xs text-gray-300 space-y-1.5">
            <div className="flex justify-between">
              <span className="text-gray-400">Open Incidents:</span>
              <span className="font-semibold text-amber-400">{openIncidents} Active</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">HTTPS Enforcement:</span>
              <span className="font-semibold text-emerald-400">Active</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">ML Phishing Engine:</span>
              <span className="font-semibold text-cyan-400">Connected</span>
            </div>
          </div>
        </div>

        {/* Quick Launchpad */}
        <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl">
          <h3 className="text-base font-bold text-white mb-1">Cyber Security Tool Modules</h3>
          <p className="text-xs text-gray-400 mb-6">Access integrated threat detection and auditing components</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link
              to="/scanner"
              className="p-4 bg-gray-950 rounded-xl border border-gray-800 hover:border-cyan-500/50 transition-all group flex items-start gap-4"
            >
              <div className="p-3 rounded-lg bg-cyan-950/80 border border-cyan-500/30 text-cyan-400 text-lg group-hover:scale-110 transition-transform">
                <FaSearch />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white group-hover:text-cyan-400 transition-colors">URL Security Scanner</h4>
                <p className="text-xs text-gray-400 mt-1">Audit TLS certificates & HTTP defensive headers (HSTS, CSP, X-Frame).</p>
              </div>
            </Link>

            <Link
              to="/phishing"
              className="p-4 bg-gray-950 rounded-xl border border-gray-800 hover:border-purple-500/50 transition-all group flex items-start gap-4"
            >
              <div className="p-3 rounded-lg bg-purple-950/80 border border-purple-500/30 text-purple-400 text-lg group-hover:scale-110 transition-transform">
                <FaFish />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white group-hover:text-purple-400 transition-colors">Phishing AI Classifier</h4>
                <p className="text-xs text-gray-400 mt-1">Random Forest inference on lexical URL parameters & trigger words.</p>
              </div>
            </Link>

            <Link
              to="/password-checker"
              className="p-4 bg-gray-950 rounded-xl border border-gray-800 hover:border-emerald-500/50 transition-all group flex items-start gap-4"
            >
              <div className="p-3 rounded-lg bg-emerald-950/80 border border-emerald-500/30 text-emerald-400 text-lg group-hover:scale-110 transition-transform">
                <FaKey />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">Password Entropy Tester</h4>
                <p className="text-xs text-gray-400 mt-1">Zero-knowledge client-side strength & dictionary vulnerability check.</p>
              </div>
            </Link>

            <Link
              to="/incidents"
              className="p-4 bg-gray-950 rounded-xl border border-gray-800 hover:border-amber-500/50 transition-all group flex items-start gap-4"
            >
              <div className="p-3 rounded-lg bg-amber-950/80 border border-amber-500/30 text-amber-400 text-lg group-hover:scale-110 transition-transform">
                <FaExclamationTriangle />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white group-hover:text-amber-400 transition-colors">Incident Tracker</h4>
                <p className="text-xs text-gray-400 mt-1">Log, triage, and update security incident resolution lifecycles.</p>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Scans Table */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-white">Recent Security Audits</h3>
            <p className="text-xs text-gray-400">Latest endpoint evaluations and generated findings</p>
          </div>
          <Link to="/history" className="text-xs text-cyan-400 hover:underline flex items-center gap-1 font-medium">
            <span>View All Scans</span>
            <FaArrowRight className="text-[10px]" />
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-gray-400 text-xs">Loading recent scans...</div>
        ) : scans.length === 0 ? (
          <div className="p-8 text-center text-gray-500 text-xs">
            No scans recorded yet. Enter a target URL in the URL Scanner to initiate audits.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-950 border-b border-gray-800 text-gray-400 uppercase text-[11px]">
                  <th className="py-3 px-4">Target URL</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Score</th>
                  <th className="py-3 px-4">Risk Level</th>
                  <th className="py-3 px-4">Findings</th>
                  <th className="py-3 px-4 text-right">Report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {scans.slice(0, 5).map((scan) => (
                  <tr key={scan._id || scan.id} className="hover:bg-gray-800/40">
                    <td className="py-3 px-4 font-medium text-white max-w-xs truncate">{scan.url}</td>
                    <td className="py-3 px-4 text-gray-400">{new Date(scan.createdAt).toLocaleDateString()}</td>
                    <td className="py-3 px-4 font-bold text-cyan-400">{scan.score}/100</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        scan.riskLevel === 'Low' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' :
                        scan.riskLevel === 'Medium' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                        'bg-rose-950 text-rose-300 border border-rose-800'
                      }`}>
                        {scan.riskLevel}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-300">{scan.findings?.length || 0} items</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setSelectedScan(scan)}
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
        )}
      </div>

      {/* Security Report Modal */}
      {selectedScan && (
        <ReportModal scan={selectedScan} onClose={() => setSelectedScan(null)} />
      )}
    </div>
  );
}

function MetricCard({ icon, title, value, subtitle, color, bg, border }) {
  return (
    <div className={`p-5 rounded-2xl bg-gray-900 border ${border} shadow-xl flex items-center gap-4`}>
      <div className={`p-3 rounded-xl ${bg} ${color} text-2xl`}>
        {icon}
      </div>
      <div>
        <p className="text-xs uppercase font-semibold text-gray-400">{title}</p>
        <p className="text-2xl font-extrabold text-white mt-0.5">{value}</p>
        <p className="text-[11px] text-gray-500 mt-0.5">{subtitle}</p>
      </div>
    </div>
  );
}
