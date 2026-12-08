const TestimonialService = require('../services/testimonialService');

// Resolve the avatar value from the request: uploaded file takes priority,
// otherwise accept an image string (URL or base64) sent in the body.
const resolveAvatar = (req) => {
  if (req.file) {
    return `/uploads/categories/${req.file.filename}`;
  }
  return req.body.avatar || '';
};

// GET /api/testimonials
const getTestimonials = async (req, res) => {
  try {
    const data = await TestimonialService.getTestimonials();
    res.json({ success: true, data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

// POST /api/testimonials
const addTestimonial = async (req, res) => {
  try {
    const data = await TestimonialService.createTestimonial({
      name: req.body.name,
      timeLabel: req.body.timeLabel,
      rating: req.body.rating,
      avatar: resolveAvatar(req),
      text: req.body.text,
    });
    res.status(201).json({ success: true, message: 'Testimonial added successfully', data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

// PUT /api/testimonials/:id
const updateTestimonial = async (req, res) => {
  try {
    const hasNewAvatar = !!(req.file || (req.body.avatar && req.body.avatar.trim()));
    const data = await TestimonialService.updateTestimonial(req.params.id, {
      name: req.body.name,
      timeLabel: req.body.timeLabel,
      rating: req.body.rating,
      avatar: resolveAvatar(req),
      hasNewAvatar,
      text: req.body.text,
    });
    res.json({ success: true, message: 'Testimonial updated successfully', data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

// DELETE /api/testimonials/:id
const deleteTestimonial = async (req, res) => {
  try {
    await TestimonialService.deleteTestimonial(req.params.id);
    res.json({ success: true, message: 'Testimonial deleted successfully' });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getTestimonials,
  addTestimonial,
  updateTestimonial,
  deleteTestimonial,
};
