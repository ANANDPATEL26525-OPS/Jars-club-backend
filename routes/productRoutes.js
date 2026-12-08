const express = require('express');
const router = express.Router();
const upload = require('../multer/upload');
const productImageHandler = require('../middleware/productImageHandler');
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  uploadProductImages,
  deleteProduct,
} = require('../controller/productController');

// Image upload is its own request so the artwork is stored once, up front, and
// the create / update calls only carry the resulting paths.
// Declared before '/:id' so the literal path is not read as an id.
// The trailing handler reports multer/sharp failures (oversized file, non-image,
// unreadable image) as JSON, matching the shape the admin expects.
router.post(
  '/upload',
  upload.array('images', 12),
  productImageHandler,
  uploadProductImages,
  // eslint-disable-next-line no-unused-vars
  (err, req, res, next) => {
    res.status(400).json({ success: false, message: err.message || 'Image upload failed' });
  }
);

router.get('/', getProducts);
router.get('/:id', getProductById);
router.post('/', createProduct);
router.put('/:id', updateProduct);
router.delete('/:id', deleteProduct);

module.exports = router;
