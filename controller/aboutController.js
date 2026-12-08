const AboutService = require('../services/aboutService');

// GET /api/about
const getAbout = async (req, res) => {
  try {
    const data = await AboutService.getAbout();
    res.json({ success: true, data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

// PUT /api/about
const updateAbout = async (req, res) => {
  try {
    const data = await AboutService.updateAbout(req.body, req.aboutImages || {});
    res.json({ success: true, message: 'About page updated successfully', data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getAbout,
  updateAbout,
};
