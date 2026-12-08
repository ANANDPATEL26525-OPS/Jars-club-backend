const CategoryService = require('../services/categoryService');

// Resolve the image value from the request: uploaded file takes priority,
// otherwise accept an image string (URL or base64) sent in the body.
const resolveImage = (req) => {
  if (req.file) {
    return `/uploads/categories/${req.file.filename}`;
  }
  return req.body.image || '';
};

// GET /api/categories
const getCategories = async (req, res) => {
  try {
    const data = await CategoryService.getCategories();
    res.json({ success: true, data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

// POST /api/categories
const addCategory = async (req, res) => {
  try {
    const data = await CategoryService.createCategory({
      name: req.body.name,
      image: resolveImage(req),
    });
    res.status(201).json({ success: true, message: 'Category added successfully', data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

// PUT /api/categories/:id
const updateCategory = async (req, res) => {
  try {
    const hasNewImage = !!(req.file || (req.body.image && req.body.image.trim()));
    const data = await CategoryService.updateCategory(req.params.id, {
      name: req.body.name,
      image: resolveImage(req),
      hasNewImage,
    });
    res.json({ success: true, message: 'Category updated successfully', data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

// DELETE /api/categories/:id
const deleteCategory = async (req, res) => {
  try {
    const cascade = req.query.cascade === 'true' || req.query.cascade === '1';
    await CategoryService.deleteCategory(req.params.id, { cascade });
    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getCategories,
  addCategory,
  updateCategory,
  deleteCategory,
};
