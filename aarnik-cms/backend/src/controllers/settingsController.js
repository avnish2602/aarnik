const Settings = require('../models/Settings');
const AppError = require('../utils/AppError');

exports.getPublicSettings = async (req, res) => {
  const settings = await Settings.find({ isPublic: true });
  const data = settings.reduce((acc, s) => { acc[s.key] = s.value; return acc; }, {});
  res.json({ success: true, data });
};

exports.getAllSettings = async (req, res) => {
  const { group } = req.query;
  const query = group ? { group } : {};
  const settings = await Settings.find(query).sort('group key');
  res.json({ success: true, data: settings });
};

exports.updateSettings = async (req, res) => {
  const updates = req.body; // { key: value, ... }
  const results = await Promise.all(
    Object.entries(updates).map(([key, value]) =>
      Settings.findOneAndUpdate({ key }, { value }, { upsert: true, new: true })
    )
  );
  res.json({ success: true, data: results });
};

exports.getSetting = async (req, res) => {
  const setting = await Settings.findOne({ key: req.params.key });
  if (!setting) throw new AppError('Setting not found', 404);
  res.json({ success: true, data: setting });
};

exports.deleteSetting = async (req, res) => {
  await Settings.findOneAndDelete({ key: req.params.key });
  res.json({ success: true, message: 'Setting deleted' });
};
