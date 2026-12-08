const express = require('express');
const router = express.Router();
const upload = require('../multer/upload');
const imageHandler = require('../middleware/imageHandler');
const {
  getTestimonials,
  addTestimonial,
  updateTestimonial,
  deleteTestimonial,
} = require('../controller/testimonialController');

// Testimonial routes (homepage customer quotes)
router.get('/', getTestimonials);
router.post('/', upload.single('avatar'), imageHandler, addTestimonial);
router.put('/:id', upload.single('avatar'), imageHandler, updateTestimonial);
router.delete('/:id', deleteTestimonial);

module.exports = router;
