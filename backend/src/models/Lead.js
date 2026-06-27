const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  text: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const leadSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  phone: { type: String, trim: true, default: '' },
  source: {
    type: String,
    enum: ['Website', 'LinkedIn', 'Referral', 'Email', 'Cold Call', 'Other'],
    default: 'Website',
  },
  status: {
    type: String,
    enum: ['New', 'Contacted', 'Converted', 'Lost'],
    default: 'New',
  },
  company: { type: String, trim: true, default: '' },
  notes: [noteSchema],
}, { timestamps: true });

module.exports = mongoose.model('Lead', leadSchema);
