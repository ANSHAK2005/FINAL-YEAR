const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const seedInitialData = async () => {
  try {
    const User = require('../models/User');
    const Scan = require('../models/Scan');
    const Finding = require('../models/Finding');
    const Incident = require('../models/Incident');

    // Seed Demo Admin if not exists
    let admin = await User.findOne({ email: 'admin@cybershield.io' });
    if (!admin) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('Admin@123', salt);
      admin = await User.create({
        username: 'SecurityAdmin',
        email: 'admin@cybershield.io',
        password: hashedPassword,
        role: 'admin'
      });
      console.log('✓ Demo Admin created: admin@cybershield.io / Admin@123');
    }

    // Seed Demo User if not exists
    let demoUser = await User.findOne({ email: 'user@cybershield.io' });
    if (!demoUser) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('User@123', salt);
      demoUser = await User.create({
        username: 'StudentAnalyst',
        email: 'user@cybershield.io',
        password: hashedPassword,
        role: 'user'
      });
      console.log('✓ Demo User created: user@cybershield.io / User@123');
    }

    // Seed initial scans if empty
    const scanCount = await Scan.countDocuments();
    if (scanCount === 0) {
      const f1 = await Finding.create({
        title: 'Missing Content-Security-Policy (CSP)',
        description: 'CSP mitigates Cross-Site Scripting (XSS) and unauthorized data injection.',
        severity: 'High',
        affectedUrl: 'https://demo-banking-service.test',
        recommendation: 'Configure Content-Security-Policy header restricting script and object sources.'
      });

      const f2 = await Finding.create({
        title: 'Missing Strict-Transport-Security (HSTS)',
        description: 'HSTS ensures browsers interact exclusively through secure TLS/HTTPS channels.',
        severity: 'High',
        affectedUrl: 'https://demo-banking-service.test',
        recommendation: 'Set Strict-Transport-Security: max-age=31536000; includeSubDomains.'
      });

      const f3 = await Finding.create({
        title: 'Missing X-Frame-Options Header',
        description: 'Clickjacking defense absent. Page can be framed inside malicious third-party wrappers.',
        severity: 'Medium',
        affectedUrl: 'https://demo-banking-service.test',
        recommendation: 'Configure X-Frame-Options: SAMEORIGIN.'
      });

      const scan1 = await Scan.create({
        url: 'https://demo-banking-service.test',
        user: demoUser._id || demoUser.id,
        score: 65,
        riskLevel: 'Medium',
        findings: [f1._id || f1.id, f2._id || f2.id, f3._id || f3.id]
      });

      // Secure scan
      await Scan.create({
        url: 'https://github.com',
        user: demoUser._id || demoUser.id,
        score: 95,
        riskLevel: 'Low',
        findings: []
      });

      console.log('✓ Seeded demonstration security scans');
    }

    // Seed initial incidents if empty
    const incidentCount = await Incident.countDocuments();
    if (incidentCount === 0) {
      await Incident.create({
        title: 'Suspicious Credential Harvesting Probe',
        description: 'Multiple spoofed authentication attempts detected against the legacy authentication gateway.',
        category: 'Phishing',
        severity: 'High',
        status: 'Investigating',
        user: demoUser._id || demoUser.id
      });

      await Incident.create({
        title: 'Unrestricted Cross-Origin CORS Header Allowed',
        description: 'Public API staging endpoint reflected arbitrary origin without token verification.',
        category: 'Configuration',
        severity: 'Medium',
        status: 'Open',
        user: demoUser._id || demoUser.id
      });

      console.log('✓ Seeded demonstration security incidents');
    }
  } catch (err) {
    console.warn('Initial data seed note:', err.message);
  }
};

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cybershield';
  
  try {
    console.log(`Connecting to MongoDB at: ${uri}`);
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 1500 });
    console.log('✓ Connected to MongoDB');
  } catch (err) {
    console.log(`MongoDB service not active (${err.message}). Using Embedded Persistence Store (server/data/cybershield_db.json)`);
  }

  await seedInitialData();
};

module.exports = connectDB;
