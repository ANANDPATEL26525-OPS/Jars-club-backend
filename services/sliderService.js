const SliderModel = require('../model/sliderModel');
const httpError = require('../utils/httpError');

// Business logic for hero slides. Controllers pass plain data;
// services validate and orchestrate the model (data access).

const getSliders = () => SliderModel.getAllSliders();

const createSlider = async ({ title, image }) => {
  if (!title || !title.trim()) {
    throw httpError(400, 'Slide title is required');
  }
  return SliderModel.createSlider(title.trim(), image || '');
};

const updateSlider = async (id, { title, image, hasNewImage }) => {
  const existing = await SliderModel.getSliderById(id);
  if (!existing) {
    throw httpError(404, 'Slide not found');
  }
  const newTitle = title?.trim() || existing.name;
  const newImage = hasNewImage ? image : existing.image;
  return SliderModel.updateSlider(id, newTitle, newImage);
};

const deleteSlider = async (id) => {
  const deleted = await SliderModel.deleteSlider(id);
  if (!deleted) {
    throw httpError(404, 'Slide not found');
  }
};

module.exports = {
  getSliders,
  createSlider,
  updateSlider,
  deleteSlider,
};
