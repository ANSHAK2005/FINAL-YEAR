const mongoose = require('mongoose');
const { createModel } = require('../config/embeddedDb');

const IncidentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  severity: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], required: true },
  status: { type: String, enum: ['Open', 'Investigating', 'Resolved', 'Closed'], default: 'Open' },
  evidence: { type: String },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

const embeddedModel = createModel('incidents');
const mongooseModel = mongoose.models.Incident || mongoose.model('Incident', IncidentSchema);

const Incident = new Proxy(embeddedModel, {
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

module.exports = Incident;
