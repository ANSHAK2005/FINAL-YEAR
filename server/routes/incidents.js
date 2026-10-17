const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Incident = require('../models/Incident');

// Create incident
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, category, severity, evidence } = req.body;
    
    if (!title || !description || !category || !severity) {
      return res.status(400).json({ message: 'Title, description, category, and severity are required' });
    }

    const newIncident = new Incident({
      title: title.trim(),
      description: description.trim(),
      category,
      severity,
      evidence: evidence ? evidence.trim() : '',
      user: req.user.id,
      status: 'Open'
    });
    
    await newIncident.save();
    res.status(201).json(newIncident);
  } catch (error) {
    res.status(500).json({ message: 'Server error creating incident' });
  }
});

// Get user incidents (or all incidents if user is admin and query param all=true)
router.get('/', auth, async (req, res) => {
  try {
    const filter = (req.user.role === 'admin' && req.query.all === 'true')
      ? {}
      : { user: req.user.id };

    const incidents = await Incident.find(filter)
      .populate('user', 'username email')
      .sort({ createdAt: -1 });

    res.json(incidents);
  } catch (error) {
    res.status(500).json({ message: 'Server error retrieving incidents' });
  }
});

// Update incident status or details
router.put('/:id', auth, async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) return res.status(404).json({ message: 'Incident not found' });
    
    // Authorization: Owner or Admin
    if (incident.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to modify this incident' });
    }

    if (req.body.status) incident.status = req.body.status;
    if (req.body.title) incident.title = req.body.title;
    if (req.body.description) incident.description = req.body.description;
    if (req.body.severity) incident.severity = req.body.severity;
    if (req.body.category) incident.category = req.body.category;
    if (req.body.evidence !== undefined) incident.evidence = req.body.evidence;

    await incident.save();
    res.json(incident);
  } catch (error) {
    res.status(500).json({ message: 'Server error updating incident' });
  }
});

// Delete incident
router.delete('/:id', auth, async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) return res.status(404).json({ message: 'Incident not found' });

    if (incident.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this incident' });
    }

    await Incident.findByIdAndDelete(req.params.id);
    res.json({ message: 'Incident deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error deleting incident' });
  }
});

module.exports = router;
