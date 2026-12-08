const SubCategoryService = require('../services/subCategoryService');

// Resolve the image value from the request: uploaded file takes priority,
// otherwise accept an image string (URL or base64) sent in the body.
const resolveImage = (req) => {
  if (req.file) {
    return `/uploads/categories/${req.file.filename}`;
  }
  return req.body.image || '';
};

// GET /api/subcategories
const getSubCategories = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || null;
    const limit = parseInt(req.query.limit) || null;
    const search = req.query.search || null;
    const parentCategory = req.query.parentCategory || null;

    const result = await SubCategoryService.getSubCategories({ page, limit, search, parentCategory });
    if (page && limit) {
      res.json({
        success: true,
        data: result.data,
        pagination: {
          page,
          limit,
          totalPages: Math.ceil(result.totalCount / limit),
          totalItems: result.totalCount
        }
      });
    } else {
      res.json({ success: true, data: result.data });
    }
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

// POST /api/subcategories
const addSubCategory = async (req, res) => {
  try {
    const data = await SubCategoryService.createSubCategory({
      name: req.body.name,
      parentCategory: req.body.parentCategory,
      image: resolveImage(req),
      inCollection: req.body.inCollection,
    });
    res.status(201).json({ success: true, message: 'Sub category added successfully', data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

// PUT /api/subcategories/:id
const updateSubCategory = async (req, res) => {
  try {
    const hasNewImage = !!(req.file || (req.body.image && req.body.image.trim()));
    const data = await SubCategoryService.updateSubCategory(req.params.id, {
      name: req.body.name,
      parentCategory: req.body.parentCategory,
      image: resolveImage(req),
      hasNewImage,
      inCollection: req.body.inCollection,
    });
    res.json({ success: true, message: 'Sub category updated successfully', data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

// DELETE /api/subcategories/:id
const deleteSubCategory = async (req, res) => {
  try {
    const deleteProducts = req.query.deleteProducts === 'true' || req.query.deleteProducts === '1';
    await SubCategoryService.deleteSubCategory(req.params.id, { deleteProducts });
    res.json({ success: true, message: 'Sub category deleted successfully' });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getSubCategories,
  addSubCategory,
  updateSubCategory,
  deleteSubCategory,
};
