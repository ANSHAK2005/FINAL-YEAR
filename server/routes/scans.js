const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Scan = require('../models/Scan');
const Finding = require('../models/Finding');
const axios = require('axios');
const https = require('https');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000';

// Fallback heuristic phishing detector if ML microservice is unreachable
const fallbackPhishingDetect = (url) => {
  let score = 0;
  const reasons = [];
  
  if (!url.startsWith('https://')) {
    score += 35;
    reasons.push('Insecure HTTP protocol used instead of HTTPS');
  }
  if (url.length > 70) {
    score += 20;
    reasons.push(`Abnormally long URL (${url.length} characters)`);
  }
  const dots = (url.match(/\./g) || []).length;
  if (dots > 3) {
    score += 20;
    reasons.push(`High dot count (${dots}) indicates nested subdomains`);
  }
  const hyphens = (url.match(/-/g) || []).length;
  if (hyphens > 2) {
    score += 15;
    reasons.push(`Suspicious multiple hyphens (${hyphens}) used to disguise brand names`);
  }
  if (/\b(?:login|verify|account|update|banking|secure|signin|wallet)\b/i.test(url)) {
    score += 25;
    reasons.push('Sensitive phishing keywords detected in URL path');
  }
  if (/(?:\d{1,3}\.){3}\d{1,3}/.test(url)) {
    score += 40;
    reasons.push('Direct IP address host used instead of authenticated domain');
  }

  const isPhishing = score >= 50;
  const confidence = isPhishing ? Math.min(0.96, 0.55 + (score / 200)) : Math.max(0.60, 1 - (score / 150));
  const risk = score >= 65 ? 'High' : score >= 40 ? 'Medium' : 'Low';

  return {
    prediction: isPhishing ? 'phishing' : 'legitimate',
    confidence: Number(confidence.toFixed(2)),
    risk,
    reasons: reasons.length ? reasons : ['Domain structure appears consistent with legitimate formatting'],
    message: 'Heuristic engine evaluation (ML fallback)'
  };
};

// Scan a URL
router.post('/', auth, async (req, res) => {
  const { url } = req.body;
  if (!url || typeof url !== 'string' || !url.trim()) {
    return res.status(400).json({ message: 'A valid URL is required for scanning' });
  }

  try {
    let rawUrl = url.trim();
    let targetUrl = rawUrl.startsWith('http://') || rawUrl.startsWith('https://') 
      ? rawUrl 
      : `https://${rawUrl}`;

    let parsedUrl;
    try {
      parsedUrl = new URL(targetUrl);
    } catch {
      return res.status(400).json({ message: 'Invalid URL format' });
    }

    let findings = [];
    let scorePenalty = 0;

    // Check 1: HTTPS availability
    if (!targetUrl.startsWith('https://')) {
      findings.push({
        title: 'Missing HTTPS Transport Layer',
        description: 'The target application is using unencrypted HTTP. Data transmitted in cleartext is vulnerable to eavesdropping and Man-in-the-Middle (MitM) attacks.',
        severity: 'Critical',
        affectedUrl: targetUrl,
        recommendation: 'Obtain an SSL/TLS certificate (e.g., Let\'s Encrypt) and force automatic HTTP-to-HTTPS 301 redirection.'
      });
      scorePenalty += 35;
    }

    // Check 2: Live network request & Security Header Evaluation
    let responseHeaders = {};
    let isReachable = true;
    try {
      const resp = await axios.get(targetUrl, {
        headers: {
          'User-Agent': 'CyberShield-Security-Scanner/1.0 (Academic Security Research)'
        },
        httpsAgent: new https.Agent({ rejectUnauthorized: false }),
        timeout: 6000,
        maxRedirects: 4
      });
      responseHeaders = resp.headers || {};
    } catch (netErr) {
      isReachable = false;
      findings.push({
        title: 'Target Endpoint Timeout or Connection Reset',
        description: `Scanner could not complete handshake: ${netErr.message}. Host may be offline or actively dropping automated security probes.`,
        severity: 'Medium',
        affectedUrl: targetUrl,
        recommendation: 'Verify server uptime, DNS records, firewall ingress rules, and certificate validity.'
      });
      scorePenalty += 15;
    }

    if (isReachable) {
      // Security Headers Audit
      const securityHeaders = [
        {
          key: 'strict-transport-security',
          name: 'Strict-Transport-Security (HSTS)',
          severity: 'High',
          penalty: 20,
          desc: 'Enforces HTTPS on subsequent visits, preventing SSL-stripping attacks.',
          rec: 'Add header: Strict-Transport-Security: max-age=31536000; includeSubDomains; preload'
        },
        {
          key: 'content-security-policy',
          name: 'Content-Security-Policy (CSP)',
          severity: 'High',
          penalty: 20,
          desc: 'Restricts sources from which scripts, styles, and other resources can load, mitigating XSS and clickjacking.',
          rec: 'Define strict script-src and default-src directives in your server or proxy headers.'
        },
        {
          key: 'x-frame-options',
          name: 'X-Frame-Options',
          severity: 'Medium',
          penalty: 15,
          desc: 'Protects against Clickjacking attacks by preventing page embedding in malicious iframes.',
          rec: 'Set X-Frame-Options: SAMEORIGIN or DENY.'
        },
        {
          key: 'x-content-type-options',
          name: 'X-Content-Type-Options',
          severity: 'Low',
          penalty: 10,
          desc: 'Prevents MIME-sniffing attacks that trick browsers into executing non-executable types.',
          rec: 'Set X-Content-Type-Options: nosniff.'
        },
        {
          key: 'referrer-policy',
          name: 'Referrer-Policy',
          severity: 'Low',
          penalty: 5,
          desc: 'Controls how much referrer information is sent along with requests, preventing URI credential leakage.',
          rec: 'Set Referrer-Policy: strict-origin-when-cross-origin.'
        },
        {
          key: 'permissions-policy',
          name: 'Permissions-Policy',
          severity: 'Informational',
          penalty: 5,
          desc: 'Restricts access to browser features like microphone, camera, geolocation, and payment APIs.',
          rec: 'Implement Permissions-Policy: camera=(), microphone=(), geolocation=().'
        }
      ];

      for (const h of securityHeaders) {
        if (!responseHeaders[h.key]) {
          findings.push({
            title: `Missing ${h.name} Header`,
            description: h.desc,
            severity: h.severity,
            affectedUrl: targetUrl,
            recommendation: h.rec
          });
          scorePenalty += h.penalty;
        }
      }

      // Check for dangerous server disclosure headers
      if (responseHeaders['server'] || responseHeaders['x-powered-by']) {
        const software = [responseHeaders['server'], responseHeaders['x-powered-by']].filter(Boolean).join(', ');
        findings.push({
          title: 'Server Banner / Technology Stack Disclosure',
          description: `Server reveals specific software signatures: "${software}". Helps adversaries search known CVEs.`,
          severity: 'Low',
          affectedUrl: targetUrl,
          recommendation: 'Disable Server and X-Powered-By tokens in server configuration (e.g. app.disable("x-powered-by")).'
        });
        scorePenalty += 8;
      }
    }

    // Calculate score
    const finalScore = Math.max(0, 100 - scorePenalty);
    let riskLevel = 'Low';
    if (finalScore < 45) riskLevel = 'Critical';
    else if (finalScore < 70) riskLevel = 'High';
    else if (finalScore < 85) riskLevel = 'Medium';

    // Save Scan to Database
    const newScan = new Scan({
      url: targetUrl,
      user: req.user.id,
      score: finalScore,
      riskLevel: riskLevel
    });
    await newScan.save();

    // Link findings
    const findingsWithScan = findings.map(f => ({ ...f, scan: newScan._id }));
    const savedFindings = await Finding.insertMany(findingsWithScan);
    newScan.findings = savedFindings.map(f => f._id);
    await newScan.save();

    const populatedScan = await Scan.findById(newScan._id).populate('findings');
    res.status(201).json(populatedScan);
  } catch (error) {
    console.error('Scan execution error:', error);
    res.status(500).json({ message: 'Internal server error while executing security scan' });
  }
});

// Phishing Prediction Endpoint (Calls Python ML Service with automatic fallback)
router.post('/phishing-check', auth, async (req, res) => {
  const { url } = req.body;
  if (!url || typeof url !== 'string' || !url.trim()) {
    return res.status(400).json({ message: 'URL is required for phishing analysis' });
  }

  const cleanUrl = url.trim();

  try {
    // Attempt request to Python ML service
    const mlResponse = await axios.post(`${ML_SERVICE_URL}/predict`, { url: cleanUrl }, { timeout: 3500 });
    return res.json(mlResponse.data);
  } catch (mlErr) {
    console.warn(`ML service call failed (${mlErr.message}). Using built-in fallback heuristic detector.`);
    const fallbackResult = fallbackPhishingDetect(cleanUrl);
    return res.json(fallbackResult);
  }
});

// Get user's scan history
router.get('/', auth, async (req, res) => {
  try {
    const scans = await Scan.find({ user: req.user.id })
      .populate('findings')
      .sort({ createdAt: -1 });
    res.json(scans);
  } catch (error) {
    res.status(500).json({ message: 'Server error retrieving scans' });
  }
});

// Get single scan by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const scan = await Scan.findOne({ _id: req.params.id, user: req.user.id }).populate('findings');
    if (!scan) {
      return res.status(404).json({ message: 'Scan not found' });
    }
    res.json(scan);
  } catch (error) {
    res.status(500).json({ message: 'Server error retrieving scan details' });
  }
});

// Delete user's own scan
router.delete('/:id', auth, async (req, res) => {
  try {
    const scan = await Scan.findOne({ _id: req.params.id, user: req.user.id });
    if (!scan) {
      return res.status(404).json({ message: 'Scan not found or unauthorized' });
    }
    await Finding.deleteMany({ scan: scan._id });
    await Scan.findByIdAndDelete(scan._id);
    res.json({ message: 'Scan record and associated findings deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error deleting scan' });
  }
});

module.exports = router;
