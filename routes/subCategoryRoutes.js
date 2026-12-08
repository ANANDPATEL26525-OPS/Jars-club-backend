const express = require('express');
const router = express.Router();
const upload = require('../multer/upload');
const imageHandler = require('../middleware/imageHandler');
const {
  getSubCategories,
  addSubCategory,
  updateSubCategory,
  deleteSubCategory,
} = require('../controller/subCategoryController');

// Sub category routes (name + main category + image)
router.get('/', getSubCategories);
router.post('/', upload.single('image'), imageHandler, addSubCategory);
router.put('/:id', upload.single('image'), imageHandler, updateSubCategory);
router.delete('/:id', deleteSubCategory);

module.exports = router;
