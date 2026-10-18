import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  FaShieldAlt, FaBug, FaExclamationTriangle, FaListAlt,
  FaSearch, FaFish, FaKey, FaArrowRight,
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import ReportModal from '../components/ReportModal';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// ─── Helpers ────────────────────────────────────────────────────────────────

function scoreLabel(score) {
  if (score >= 80) return { text: 'Low Risk', color: 'text-emerald-400', bg: 'bg-emerald-950/40', border: 'border-emerald-800/50' };
  if (score >= 50) return { text: 'Moderate Risk', color: 'text-amber-400', bg: 'bg-amber-950/40', border: 'border-amber-800/50' };
  return { text: 'High Risk', color: 'text-rose-400', bg: 'bg-rose-950/40', border: 'border-rose-800/50' };
}

function riskBadge(level) {
  const map = {
    Low: 'bg-emerald-950/60 text-emerald-300 border-emerald-800/50',
    Medium: 'bg-amber-950/60 text-amber-300 border-amber-800/50',
    High: 'bg-rose-950/60 text-rose-300 border-rose-800/50',
    Critical: 'bg-rose-950/80 text-rose-200 border-rose-700/60',
  };
  return map[level] || 'bg-gray-800 text-gray-300 border-gray-700';
}

function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

// ─── Main Component ──────────────────────────────────────────────────────────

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
          axios.get(`${API_BASE}/incidents`),
        ]);
        setScans(scansRes.data || []);
        setIncidents(incsRes.data || []);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  // ── Computed metrics ──────────────────────────────────────────────────────
  const totalScans = scans.length;
  const totalFindings = scans.reduce((acc, s) => acc + (s.findings?.length || 0), 0);
  const criticalFindings = scans.reduce((acc, s) => {
    const c = s.findings?.filter(f => f.severity === 'Critical' || f.severity === 'High') || [];
    return acc + c.length;
  }, 0);
  const openIncidents = incidents.filter(i => i.status === 'Open' || i.status === 'Investigating').length;
  const avgScore = totalScans > 0
    ? Math.round(scans.reduce((acc, s) => acc + (s.score || 0), 0) / totalScans)
    : 100;

  const posture = scoreLabel(avgScore);
  const lastScan = scans.length > 0
    ? scans.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0]
    : null;

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-8 space-y-8">

      {/* ── Page Header ─────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#4A6480] mb-1">
            Security Overview
          </p>
          <h1 className="text-xl font-semibold text-[#E8EDF5]">
            Welcome back, <span className="text-white font-bold">{user?.username || 'Analyst'}</span>
          </h1>
          {lastScan ? (
            <p className="text-[12px] text-[#6B7A8D] mt-1">
              Last scan: <span className="text-[#9AA8BA]">{lastScan.url}</span>
              {' '}· {formatDate(lastScan.createdAt)} at {formatTime(lastScan.createdAt)}
            </p>
          ) : (
            <p className="text-[12px] text-[#6B7A8D] mt-1">No scans recorded yet.</p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/scanner"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-gray-950 text-[12px] font-semibold rounded transition-colors"
          >
            <FaSearch className="text-[11px]" />
            Scan URL
          </Link>
          <Link
            to="/incidents"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#101824] hover:bg-[#152032] border border-[#1E2D40] hover:border-[#263244] text-[#9AA8BA] hover:text-white text-[12px] font-medium rounded transition-colors"
          >
            <FaExclamationTriangle className="text-[11px] text-amber-400/70" />
            Incidents
          </Link>
        </div>
      </div>

      {/* ── Metrics Row ─────────────────────────────────────────────────── */}
      {loading ? (
        <MetricsSkeleton />
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard
            label="Total Scans"
            value={totalScans}
            sub="Audits logged"
            accent="cyan"
            icon={<FaListAlt />}
          />
          <StatCard
            label="Findings"
            value={totalFindings}
            sub="Across all targets"
            accent="amber"
            icon={<FaBug />}
          />
          {/* Critical gets elevated visual weight */}
          <StatCard
            label="Critical & High"
            value={criticalFindings}
            sub="Needs attention"
            accent={criticalFindings > 0 ? 'rose' : 'emerald'}
            icon={<FaExclamationTriangle />}
            elevated={criticalFindings > 0}
          />
          <StatCard
            label="Avg. Score"
            value={`${avgScore}/100`}
            sub={posture.text}
            accent={avgScore >= 80 ? 'emerald' : avgScore >= 50 ? 'amber' : 'rose'}
            icon={<FaShieldAlt />}
          />
        </div>
      )}

      {/* ── Middle Row: Posture + Tools ──────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

        {/* Posture Panel (2/5) */}
        <div className="lg:col-span-2 bg-[#101824] border border-[#1E2D40] rounded-xl p-5 flex flex-col gap-5">
          <div>
            <h2 className="text-[13px] font-semibold text-[#E8EDF5] mb-0.5">Defense Posture</h2>
            <p className="text-[11px] text-[#6B7A8D]">Average score across {totalScans} scanned target{totalScans !== 1 ? 's' : ''}</p>
          </div>

          {/* Score bar */}
          <div className="space-y-2">
            <div className="flex items-baseline justify-between">
              <span className="text-4xl font-bold text-[#E8EDF5]">{avgScore}</span>
              <span className="text-[11px] text-[#6B7A8D]">/ 100</span>
            </div>
            {/* Track */}
            <div className="h-1.5 w-full bg-[#0B111C] rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${
                  avgScore >= 80 ? 'bg-emerald-500' :
                  avgScore >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                }`}
                style={{ width: `${avgScore}%` }}
              />
            </div>
            <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-semibold border ${posture.bg} ${posture.border} ${posture.color}`}>
              {posture.text}
            </div>
          </div>

          {/* Score legend */}
          <div className="text-[11px] text-[#6B7A8D] space-y-0.5">
            <p>Score reflects header security, TLS config, and HTTP policy checks performed on scanned URLs.</p>
          </div>

          {/* Operational status */}
          <div className="border-t border-[#1E2D40] pt-4 space-y-2.5">
            <StatusRow label="Open Incidents" value={openIncidents > 0 ? `${openIncidents} open` : 'None'} color={openIncidents > 0 ? 'amber' : 'emerald'} />
            <StatusRow label="Scans in history" value={totalScans > 0 ? `${totalScans} recorded` : 'None'} color="cyan" />
            <StatusRow label="Critical findings" value={criticalFindings > 0 ? `${criticalFindings} items` : 'None'} color={criticalFindings > 0 ? 'rose' : 'emerald'} />
          </div>
        </div>

        {/* Tool Modules (3/5) */}
        <div className="lg:col-span-3 bg-[#101824] border border-[#1E2D40] rounded-xl p-5 flex flex-col">
          <div className="mb-4">
            <h2 className="text-[13px] font-semibold text-[#E8EDF5] mb-0.5">Security Tools</h2>
            <p className="text-[11px] text-[#6B7A8D]">Threat detection and analysis modules</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1">
            <ToolCard
              to="/scanner"
              icon={<FaSearch />}
              title="URL Security Scanner"
              desc="Audit TLS, HSTS, CSP, X-Frame-Options, and response headers."
              iconColor="text-cyan-400"
              iconBg="bg-cyan-950/50"
            />
            <ToolCard
              to="/phishing"
              icon={<FaFish />}
              title="Phishing AI Classifier"
              desc="Random Forest inference on URL lexical features and patterns."
              iconColor="text-violet-400"
              iconBg="bg-violet-950/50"
            />
            <ToolCard
              to="/password-checker"
              icon={<FaKey />}
              title="Password Strength Tester"
              desc="Client-side entropy analysis and dictionary vulnerability check."
              iconColor="text-emerald-400"
              iconBg="bg-emerald-950/50"
            />
            <ToolCard
              to="/incidents"
              icon={<FaExclamationTriangle />}
              title="Incident Tracker"
              desc="Log, triage, and resolve security incidents through their lifecycle."
              iconColor="text-amber-400"
              iconBg="bg-amber-950/50"
              badge={openIncidents > 0 ? `${openIncidents} open` : null}
            />
          </div>
        </div>
      </div>

      {/* ── Recent Scans ─────────────────────────────────────────────────── */}
      <div className="bg-[#101824] border border-[#1E2D40] rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#1E2D40]">
          <div>
            <h2 className="text-[13px] font-semibold text-[#E8EDF5]">Recent Scans</h2>
            <p className="text-[11px] text-[#6B7A8D]">Last {Math.min(scans.length, 5)} of {scans.length} recorded audits</p>
          </div>
          {scans.length > 0 && (
            <Link to="/history" className="flex items-center gap-1 text-[11px] text-cyan-400 hover:text-cyan-300 font-medium transition-colors">
              View all <FaArrowRight className="text-[9px]" />
            </Link>
          )}
        </div>

        {loading ? (
          <TableSkeleton />
        ) : scans.length === 0 ? (
          <EmptyState
            icon={<FaSearch className="text-2xl" />}
            title="No scans yet"
            desc="Run your first URL audit to see results here."
            action={{ to: '/scanner', label: 'Scan a URL' }}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#0B111C]">
                  {['Target URL', 'Date', 'Score', 'Risk', 'Findings', ''].map((h) => (
                    <th key={h} className="px-5 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-[#4A6480]">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {scans.slice(0, 5).map((scan, idx) => (
                  <tr
                    key={scan._id || scan.id}
                    className={`border-t border-[#1A2535] hover:bg-[#0F1A26] transition-colors ${idx === 0 ? 'border-t-0' : ''}`}
                  >
                    <td className="px-5 py-3 text-[12px] font-medium text-[#D8E2EF] max-w-[200px] truncate">
                      {scan.url}
                    </td>
                    <td className="px-5 py-3 text-[11px] text-[#6B7A8D] whitespace-nowrap">
                      {formatDate(scan.createdAt)}
                    </td>
                    <td className="px-5 py-3">
                      <span className={`text-[12px] font-bold ${
                        scan.score >= 80 ? 'text-emerald-400' :
                        scan.score >= 50 ? 'text-amber-400' : 'text-rose-400'
                      }`}>
                        {scan.score}
                      </span>
                      <span className="text-[10px] text-[#4A6480]">/100</span>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase border ${riskBadge(scan.riskLevel)}`}>
                        {scan.riskLevel}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-[12px] text-[#9AA8BA]">
                      {scan.findings?.length || 0}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={() => setSelectedScan(scan)}
                        className="text-[11px] font-medium text-[#9AA8BA] hover:text-cyan-400 transition-colors px-2 py-1 rounded hover:bg-cyan-950/20"
                      >
                        Report
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Report Modal ─────────────────────────────────────────────────── */}
      {selectedScan && (
        <ReportModal scan={selectedScan} onClose={() => setSelectedScan(null)} />
      )}
    </div>
  );
}

// ─── Sub-components ──────────────────────────────────────────────────────────

const accentMap = {
  cyan:    { val: 'text-cyan-400',    dot: 'bg-cyan-400',    num: 'text-cyan-400' },
  amber:   { val: 'text-amber-400',   dot: 'bg-amber-400',   num: 'text-amber-400' },
  rose:    { val: 'text-rose-400',    dot: 'bg-rose-400',    num: 'text-rose-400' },
  emerald: { val: 'text-emerald-400', dot: 'bg-emerald-400', num: 'text-emerald-400' },
};

function StatCard({ label, value, sub, accent, icon, elevated }) {
  const a = accentMap[accent] || accentMap.cyan;
  return (
    <div className={`bg-[#101824] rounded-xl p-4 border transition-colors ${
      elevated
        ? 'border-rose-800/60 bg-rose-950/10'
        : 'border-[#1E2D40]'
    }`}>
      <div className="flex items-start justify-between mb-3">
        <p className="text-[11px] font-medium text-[#6B7A8D] leading-tight">{label}</p>
        <span className={`text-[12px] ${a.val} opacity-60`}>{icon}</span>
      </div>
      <p className={`text-2xl font-bold ${a.num} leading-none mb-1`}>{value}</p>
      <p className="text-[11px] text-[#4A6480]">{sub}</p>
    </div>
  );
}

function ToolCard({ to, icon, title, desc, iconColor, iconBg, badge }) {
  return (
    <Link
      to={to}
      className="group flex items-start gap-3 p-3.5 rounded-lg border border-[#1A2535] hover:border-[#263244] bg-[#0B111C] hover:bg-[#0F1A26] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-500"
    >
      <div className={`mt-0.5 flex items-center justify-center w-7 h-7 rounded ${iconBg} ${iconColor} shrink-0 text-[12px]`}>
        {icon}
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <h3 className="text-[12px] font-semibold text-[#D8E2EF] group-hover:text-white transition-colors leading-tight">{title}</h3>
          {badge && (
            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-amber-950/60 text-amber-300 border border-amber-800/50 shrink-0">
              {badge}
            </span>
          )}
        </div>
        <p className="text-[11px] text-[#6B7A8D] leading-relaxed">{desc}</p>
      </div>
      <FaArrowRight className="text-[10px] text-[#3A5070] group-hover:text-[#6B7A8D] shrink-0 mt-1 transition-colors" />
    </Link>
  );
}

function StatusRow({ label, value, color }) {
  const colorMap = {
    amber:   'text-amber-400',
    emerald: 'text-emerald-400',
    cyan:    'text-cyan-400',
    rose:    'text-rose-400',
  };
  return (
    <div className="flex items-center justify-between">
      <span className="text-[11px] text-[#6B7A8D]">{label}</span>
      <span className={`text-[11px] font-semibold ${colorMap[color] || 'text-[#9AA8BA]'}`}>{value}</span>
    </div>
  );
}

function EmptyState({ icon, title, desc, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
      <span className="text-[#263244] mb-3">{icon}</span>
      <p className="text-[13px] font-semibold text-[#6B7A8D] mb-1">{title}</p>
      <p className="text-[12px] text-[#4A6480] mb-4">{desc}</p>
      {action && (
        <Link
          to={action.to}
          className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-gray-950 text-[12px] font-semibold rounded transition-colors"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}

function MetricsSkeleton() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="bg-[#101824] border border-[#1E2D40] rounded-xl p-4 animate-pulse">
          <div className="h-3 w-20 bg-[#1E2D40] rounded mb-4" />
          <div className="h-7 w-12 bg-[#1E2D40] rounded mb-2" />
          <div className="h-2.5 w-16 bg-[#1A2535] rounded" />
        </div>
      ))}
    </div>
  );
}

function TableSkeleton() {
  return (
    <div className="p-5 space-y-3 animate-pulse">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="flex gap-4">
          <div className="h-3 flex-1 bg-[#1E2D40] rounded" />
          <div className="h-3 w-20 bg-[#1A2535] rounded" />
          <div className="h-3 w-10 bg-[#1A2535] rounded" />
        </div>
      ))}
    </div>
  );
}
