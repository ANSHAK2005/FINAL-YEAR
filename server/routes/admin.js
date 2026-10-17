const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const User = require('../models/User');
const Scan = require('../models/Scan');
const Incident = require('../models/Incident');
const Finding = require('../models/Finding');

// Get all users
router.get('/users', [auth, admin], async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error retrieving users' });
  }
});

// Update user role
router.put('/users/:id/role', [auth, admin], async (req, res) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role specified' });
    }
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error updating user role' });
  }
});

// Delete user
router.delete('/users/:id', [auth, admin], async (req, res) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ message: 'Cannot delete your own admin account' });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error deleting user' });
  }
});

// Get all system scans
router.get('/scans', [auth, admin], async (req, res) => {
  try {
    const scans = await Scan.find()
      .populate('user', 'username email')
      .populate('findings')
      .sort({ createdAt: -1 })
      .limit(100);
    res.json(scans);
  } catch (error) {
    res.status(500).json({ message: 'Server error retrieving system scans' });
  }
});

// Get all system incidents
router.get('/incidents', [auth, admin], async (req, res) => {
  try {
    const incidents = await Incident.find()
      .populate('user', 'username email')
      .sort({ createdAt: -1 });
    res.json(incidents);
  } catch (error) {
    res.status(500).json({ message: 'Server error retrieving system incidents' });
  }
});

// Get system stats
router.get('/stats', [auth, admin], async (req, res) => {
  try {
    const userCount = await User.countDocuments();
    const scanCount = await Scan.countDocuments();
    const incidentCount = await Incident.countDocuments();
    const openIncidents = await Incident.countDocuments({ status: { $in: ['Open', 'Investigating'] } });
    const criticalFindings = await Finding.countDocuments({ severity: { $in: ['Critical', 'High'] } });
    
    const scans = await Scan.find().select('score');
    const avgScore = scans.length 
      ? Math.round(scans.reduce((acc, s) => acc + (s.score || 0), 0) / scans.length)
      : 100;

    res.json({
      users: userCount,
      scans: scanCount,
      incidents: incidentCount,
      openIncidents,
      criticalFindings,
      averageScore: avgScore
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error calculating system statistics' });
  }
});

module.exports = router;
