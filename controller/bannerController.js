const BannerService = require('../services/bannerService');

// Resolve the image value from the request: uploaded file takes priority,
// otherwise accept an image string (URL or base64) sent in the body.
const resolveImage = (req) => {
  if (req.file) {
    return `/uploads/categories/${req.file.filename}`;
  }
  return req.body.image || '';
};

// GET /api/banners
const getBanners = async (req, res) => {
  try {
    const data = await BannerService.getBanners();
    res.json({ success: true, data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

// POST /api/banners
const addBanner = async (req, res) => {
  try {
    const data = await BannerService.createBanner({
      name: req.body.name,
      image: resolveImage(req),
    });
    res.status(201).json({ success: true, message: 'Banner added successfully', data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

// PUT /api/banners/:id
const updateBanner = async (req, res) => {
  try {
    const hasNewImage = !!(req.file || (req.body.image && req.body.image.trim()));
    const data = await BannerService.updateBanner(req.params.id, {
      name: req.body.name,
      image: resolveImage(req),
      hasNewImage,
    });
    res.json({ success: true, message: 'Banner updated successfully', data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

// DELETE /api/banners/:id
const deleteBanner = async (req, res) => {
  try {
    await BannerService.deleteBanner(req.params.id);
    res.json({ success: true, message: 'Banner deleted successfully' });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getBanners,
  addBanner,
  updateBanner,
  deleteBanner,
};
