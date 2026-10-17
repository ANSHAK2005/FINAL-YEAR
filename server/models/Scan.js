const mongoose = require('mongoose');
const { createModel } = require('../config/embeddedDb');

const ScanSchema = new mongoose.Schema({
  url: { type: String, required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  score: { type: Number },
  riskLevel: { type: String },
  findings: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Finding' }],
  createdAt: { type: Date, default: Date.now }
});

const embeddedModel = createModel('scans');
const mongooseModel = mongoose.models.Scan || mongoose.model('Scan', ScanSchema);

const Scan = new Proxy(embeddedModel, {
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

module.exports = Scan;
