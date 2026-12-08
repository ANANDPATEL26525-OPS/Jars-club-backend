const SliderService = require('../services/sliderService');

// Resolve the image value from the request: uploaded file takes priority,
// otherwise accept an image string (URL or base64) sent in the body.
const resolveImage = (req) => {
  if (req.file) {
    return `/uploads/categories/${req.file.filename}`;
  }
  return req.body.image || '';
};

// GET /api/sliders
const getSliders = async (req, res) => {
  try {
    const data = await SliderService.getSliders();
    res.json({ success: true, data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

// POST /api/sliders
const addSlider = async (req, res) => {
  try {
    const data = await SliderService.createSlider({
      title: req.body.title,
      image: resolveImage(req),
    });
    res.status(201).json({ success: true, message: 'Slide added successfully', data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

// PUT /api/sliders/:id
const updateSlider = async (req, res) => {
  try {
    const hasNewImage = !!(req.file || (req.body.image && req.body.image.trim()));
    const data = await SliderService.updateSlider(req.params.id, {
      title: req.body.title,
      image: resolveImage(req),
      hasNewImage,
    });
    res.json({ success: true, message: 'Slide updated successfully', data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

// DELETE /api/sliders/:id
const deleteSlider = async (req, res) => {
  try {
    await SliderService.deleteSlider(req.params.id);
    res.json({ success: true, message: 'Slide deleted successfully' });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getSliders,
  addSlider,
  updateSlider,
  deleteSlider,
};
