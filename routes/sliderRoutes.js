const express = require('express');
const router = express.Router();
const upload = require('../multer/upload');
const imageHandler = require('../middleware/imageHandler');
const {
  getSliders,
  addSlider,
  updateSlider,
  deleteSlider,
} = require('../controller/sliderController');

// Hero slider routes (title + image)
router.get('/', getSliders);
router.post('/', upload.single('image'), imageHandler, addSlider);
router.put('/:id', upload.single('image'), imageHandler, updateSlider);
router.delete('/:id', deleteSlider);

module.exports = router;
