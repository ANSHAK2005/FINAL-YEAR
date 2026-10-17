import React from 'react';
import { FaShieldAlt, FaPrint, FaTimes, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';

export default function ReportModal({ scan, onClose }) {
  if (!scan) return null;

  const handlePrint = () => {
    window.print();
  };

  const findings = scan.findings || [];
  const criticalCount = findings.filter(f => f.severity === 'Critical').length;
  const highCount = findings.filter(f => f.severity === 'High').length;
  const mediumCount = findings.filter(f => f.severity === 'Medium').length;
  const lowCount = findings.filter(f => f.severity === 'Low' || f.severity === 'Informational').length;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-4xl bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl overflow-hidden print:border-none print:shadow-none print:bg-white print:text-black">
        {/* Modal Action Bar (Hidden on print) */}
        <div className="p-4 bg-gray-950 border-b border-gray-800 flex justify-between items-center print:hidden">
          <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm">
            <FaShieldAlt />
            <span>CyberShield Security Audit Report</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="px-4 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-gray-950 font-bold text-xs rounded-lg flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <FaPrint />
              <span>Print / Save as PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800"
            >
              <FaTimes className="text-base" />
            </button>
          </div>
        </div>

        {/* Printable Report Body */}
        <div className="p-8 space-y-6 text-gray-200 print:text-black print:p-0">
          {/* Header */}
          <div className="flex justify-between items-start border-b border-gray-800 pb-6 print:border-gray-300">
            <div>
              <div className="flex items-center gap-2 text-xl font-bold text-cyan-400 print:text-blue-700">
                <FaShieldAlt />
                <span>CYBERSHIELD DEFENSIVE PLATFORM</span>
              </div>
              <p className="text-xs text-gray-400 print:text-gray-600 mt-1">
                Automated Web Application Security & Threat Audit Report
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                Audit Timestamp: {new Date(scan.createdAt).toUTCString()}
              </p>
            </div>
            <div className="text-right">
              <span className={`px-3 py-1 rounded text-xs font-bold uppercase ${
                scan.riskLevel === 'Low' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' :
                scan.riskLevel === 'Medium' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                'bg-rose-950 text-rose-300 border border-rose-800'
              }`}>
                {scan.riskLevel} Risk Posture
              </span>
              <p className="text-xs text-gray-400 print:text-gray-600 mt-2 font-mono">
                Report ID: {scan._id || scan.id}
              </p>
            </div>
          </div>

          {/* Executive Target Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-gray-950 rounded-xl border border-gray-800 print:bg-gray-100 print:border-gray-300">
              <p className="text-xs text-gray-400 print:text-gray-600 uppercase font-semibold">Target URL</p>
              <p className="text-sm font-bold text-white print:text-black mt-1 break-all">{scan.url}</p>
            </div>
            <div className="p-4 bg-gray-950 rounded-xl border border-gray-800 print:bg-gray-100 print:border-gray-300 text-center">
              <p className="text-xs text-gray-400 print:text-gray-600 uppercase font-semibold">Overall Security Score</p>
              <p className="text-3xl font-extrabold text-cyan-400 print:text-blue-700 mt-1">{scan.score} / 100</p>
            </div>
            <div className="p-4 bg-gray-950 rounded-xl border border-gray-800 print:bg-gray-100 print:border-gray-300">
              <p className="text-xs text-gray-400 print:text-gray-600 uppercase font-semibold">Vulnerability Breakdown</p>
              <div className="flex justify-between items-center text-xs mt-2">
                <span className="text-rose-400 font-semibold">{criticalCount} Crit / {highCount} High</span>
                <span className="text-amber-400 font-semibold">{mediumCount} Med</span>
                <span className="text-blue-400 font-semibold">{lowCount} Low</span>
              </div>
            </div>
          </div>

          {/* Executive Overview */}
          <div className="p-4 bg-gray-950/60 rounded-xl border border-gray-800 print:border-gray-300 text-xs text-gray-300 print:text-gray-700 leading-relaxed">
            <h4 className="font-bold uppercase tracking-wider text-gray-400 print:text-gray-900 mb-1">
              Executive Assessment
            </h4>
            <p>
              The target endpoint was evaluated across transport encryption protocols, response headers (HSTS, CSP, X-Frame-Options, 
              MIME protections), and domain configurations. An overall score of <span className="font-bold text-cyan-400 print:text-black">{scan.score}/100</span> indicates 
              that the system exhibits {scan.riskLevel.toLowerCase()} security risk. Implementation of the prioritized remediations listed below 
              will significantly strengthen resilience against Clickjacking, Cross-Site Scripting, and Man-in-the-Middle exploits.
            </p>
          </div>

          {/* Findings Table */}
          <div>
            <h4 className="text-sm font-bold text-white print:text-black uppercase tracking-wider mb-3">
              Identified Vulnerabilities & Remediation Steps ({findings.length})
            </h4>

            {findings.length > 0 ? (
              <div className="space-y-3">
                {findings.map((f, i) => (
                  <div key={i} className="p-4 bg-gray-950 rounded-xl border border-gray-800 print:bg-white print:border-gray-300 text-xs">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="font-bold text-sm text-white print:text-black">{f.title}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        f.severity === 'Critical' ? 'bg-rose-950 text-rose-300 border border-rose-800' :
                        f.severity === 'High' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                        f.severity === 'Medium' ? 'bg-yellow-950 text-yellow-300 border border-yellow-800' :
                        'bg-blue-950 text-blue-300 border border-blue-800'
                      }`}>
                        {f.severity}
                      </span>
                    </div>
                    <p className="text-gray-400 print:text-gray-700 mb-2">{f.description}</p>
                    <div className="p-2 bg-gray-900 print:bg-gray-100 rounded border border-gray-800 print:border-gray-200">
                      <span className="font-semibold text-cyan-400 print:text-blue-800">Remediation Action: </span>
                      <span className="font-mono text-gray-300 print:text-gray-800">{f.recommendation}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 bg-gray-950 rounded-xl border border-gray-800 text-center text-xs text-emerald-400">
                <FaCheckCircle className="text-2xl mx-auto mb-1" />
                <span>No critical security misconfigurations identified during this inspection.</span>
              </div>
            )}
          </div>

          {/* Disclaimer & Footer */}
          <div className="pt-4 border-t border-gray-800 print:border-gray-300 text-[10px] text-gray-500 flex justify-between">
            <span>Generated by CyberShield Automated Threat Analysis Platform</span>
            <span>Academic Defensive Security Project</span>
          </div>
        </div>
      </div>
    </div>
  );
}
