const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  value: mongoose.Schema.Types.Mixed,
  group: { type: String, default: 'general' },
  label: String,
  type: { type: String, enum: ['string', 'number', 'boolean', 'json', 'image'], default: 'string' },
  isPublic: { type: Boolean, default: false },
}, { timestamps: true });

settingsSchema.statics.getValue = async function (key) {
  const setting = await this.findOne({ key });
  return setting ? setting.value : null;
};

settingsSchema.statics.setValue = async function (key, value, options = {}) {
  return this.findOneAndUpdate({ key }, { value, ...options }, { upsert: true, new: true });
};

settingsSchema.statics.getGroup = async function (group) {
  const settings = await this.find({ group });
  return settings.reduce((acc, s) => { acc[s.key] = s.value; return acc; }, {});
};

module.exports = mongoose.model('Settings', settingsSchema);
