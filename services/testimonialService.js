const TestimonialModel = require('../model/testimonialModel');
const httpError = require('../utils/httpError');

const getTestimonials = () => TestimonialModel.getAllTestimonials();

const createTestimonial = async ({ name, timeLabel, rating, avatar, text }) => {
  if (!name || !name.trim()) {
    throw httpError(400, 'Testimonial name is required');
  }
  if (!text || !text.trim()) {
    throw httpError(400, 'Testimonial text is required');
  }
  const parsedRating = Math.min(5, Math.max(1, parseInt(rating, 10) || 5));
  return TestimonialModel.createTestimonial(name.trim(), timeLabel || '', parsedRating, avatar || '', text.trim());
};

const updateTestimonial = async (id, { name, timeLabel, rating, avatar, hasNewAvatar, text }) => {
  const existing = await TestimonialModel.getTestimonialById(id);
  if (!existing) {
    throw httpError(404, 'Testimonial not found');
  }
  const newName = name?.trim() || existing.name;
  const newTimeLabel = timeLabel !== undefined ? timeLabel : existing.time_label;
  const newRating = rating !== undefined ? Math.min(5, Math.max(1, parseInt(rating, 10) || existing.rating)) : existing.rating;
  const newAvatar = hasNewAvatar ? avatar : existing.avatar;
  const newText = text?.trim() || existing.text;
  return TestimonialModel.updateTestimonial(id, newName, newTimeLabel, newRating, newAvatar, newText);
};

const deleteTestimonial = async (id) => {
  const deleted = await TestimonialModel.deleteTestimonial(id);
  if (!deleted) {
    throw httpError(404, 'Testimonial not found');
  }
};

module.exports = {
  getTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
};
