const Media = require('../models/Media');
const AppError = require('../utils/AppError');
const { cloudinary, useCloudinary } = require('../config/cloudinary');
const APIFeatures = require('../utils/APIFeatures');

exports.getMedia = async (req, res) => {
  const features = new APIFeatures(Media.find(), req.query)
    .filter().search(['filename', 'alt', 'tags']).sort().paginate();
  const [data, total] = await Promise.all([features.query.populate('uploadedBy', 'name'), Media.countDocuments()]);
  res.json({ success: true, count: data.length, total, page: features.page, pages: Math.ceil(total / features.limit), data });
};

exports.uploadMedia = async (req, res) => {
  if (!req.files?.length && !req.file) throw new AppError('No files uploaded', 400);
  const files = req.files || [req.file];

  const mediaItems = await Promise.all(files.map(async (file) => {
    const mediaData = {
      filename: file.filename || file.public_id || file.originalname,
      originalName: file.originalname,
      url: useCloudinary ? file.path : `/uploads/${file.filename}`,
      publicId: file.public_id || file.filename,
      mimeType: file.mimetype,
      size: file.size,
      folder: req.body.folder || 'general',
      alt: req.body.alt || '',
      uploadedBy: req.user.id,
    };
    return Media.create(mediaData);
  }));

  res.status(201).json({ success: true, count: mediaItems.length, data: mediaItems });
};

exports.updateMedia = async (req, res) => {
  const { alt, caption, tags, folder } = req.body;
  const media = await Media.findByIdAndUpdate(req.params.id, { alt, caption, tags, folder }, { new: true });
  if (!media) throw new AppError('Media not found', 404);
  res.json({ success: true, data: media });
};

exports.deleteMedia = async (req, res) => {
  const media = await Media.findById(req.params.id);
  if (!media) throw new AppError('Media not found', 404);

  if (useCloudinary && media.publicId) {
    try { await cloudinary.uploader.destroy(media.publicId); } catch (e) { /* ignore */ }
  }

  await media.deleteOne();
  res.json({ success: true, message: 'Media deleted' });
};

exports.bulkDeleteMedia = async (req, res) => {
  const { ids } = req.body;
  const items = await Media.find({ _id: { $in: ids } });

  if (useCloudinary) {
    await Promise.all(items.filter(m => m.publicId).map(m => cloudinary.uploader.destroy(m.publicId).catch(() => {})));
  }

  await Media.deleteMany({ _id: { $in: ids } });
  res.json({ success: true, message: `${items.length} media items deleted` });
};
