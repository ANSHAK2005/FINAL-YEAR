const mongoose = require('mongoose');
const { createModel } = require('../config/embeddedDb');

const FindingSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  severity: { type: String, enum: ['Informational', 'Low', 'Medium', 'High', 'Critical'], required: true },
  affectedUrl: { type: String },
  evidence: { type: String },
  recommendation: { type: String },
  timestamp: { type: Date, default: Date.now },
  scan: { type: mongoose.Schema.Types.ObjectId, ref: 'Scan' }
});

const embeddedModel = createModel('findings');
const mongooseModel = mongoose.models.Finding || mongoose.model('Finding', FindingSchema);

const Finding = new Proxy(embeddedModel, {
  get(target, prop) {
    const active = (mongoose.connection && mongoose.connection.readyState === 1) ? mongooseModel : embeddedModel;
    const val = active[prop];
    return typeof val === 'function' ? val.bind(active) : val;
  },
  construct(target, args) {
    const active = (mongoose.connection && mongoose.connection.readyState === 1) ? mongooseModel : embeddedModel;
    return new active(...args);
  }
});

module.exports = Finding;
