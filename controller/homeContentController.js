const HomeContentService = require('../services/homeContentService');

// GET /api/home-content
const getHomeContent = async (req, res) => {
  try {
    const data = await HomeContentService.getHomeContent();
    res.json({ success: true, data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

// PUT /api/home-content
const updateHomeContent = async (req, res) => {
  try {
    const data = await HomeContentService.updateHomeContent(req.body);
    res.json({ success: true, message: 'Home page content updated successfully', data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getHomeContent,
  updateHomeContent,
};
