const express = require('express');
const router = express.Router();
const upload = require('../multer/upload');
const imageHandler = require('../middleware/imageHandler');
const {
  getCategories,
  addCategory,
  updateCategory,
  deleteCategory,
} = require('../controller/categoryController');

// Main category routes (title + image)
router.get('/', getCategories);
router.post('/', upload.single('image'), imageHandler, addCategory);
router.put('/:id', upload.single('image'), imageHandler, updateCategory);
router.delete('/:id', deleteCategory);

module.exports = router;
