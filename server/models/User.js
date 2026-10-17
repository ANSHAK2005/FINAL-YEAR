const mongoose = require('mongoose');
const { createModel } = require('../config/embeddedDb');

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  createdAt: { type: Date, default: Date.now }
});

const embeddedModel = createModel('users');
const mongooseModel = mongoose.models.User || mongoose.model('User', UserSchema);

const User = new Proxy(embeddedModel, {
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

module.exports = User;
