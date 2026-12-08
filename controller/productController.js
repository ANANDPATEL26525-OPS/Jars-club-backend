const ProductService = require('../services/productService');

const getProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || null;
    const limit = parseInt(req.query.limit) || null;
    const search = req.query.search || null;
    const category = req.query.category || null;
    const subCategory = req.query.subCategory || null;

    const result = await ProductService.getProducts({ page, limit, search, category, subCategory });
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

const getProductById = async (req, res) => {
  try {
    const data = await ProductService.getProductById(req.params.id);
    if (!data) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

const createProduct = async (req, res) => {
  try {
    const data = await ProductService.createProduct(req.body);
    res.status(201).json({ success: true, message: 'Product created successfully', data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const data = await ProductService.updateProduct(req.params.id, req.body);
    res.json({ success: true, message: 'Product updated successfully', data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

// Store uploaded product artwork and hand back the saved paths, which the admin
// then sends as plain strings on the create / update request.
const uploadProductImages = (req, res) => {
  const paths = req.imagePaths || [];
  if (paths.length === 0) {
    return res.status(400).json({ success: false, message: 'No image uploaded' });
  }
  res.json({ success: true, data: paths });
};

const deleteProduct = async (req, res) => {
  try {
    await ProductService.deleteProduct(req.params.id);
    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
    
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  uploadProductImages,
  deleteProduct,
};
