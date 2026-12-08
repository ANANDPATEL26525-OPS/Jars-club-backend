const ProductModel = require('../model/productModel');
const httpError = require('../utils/httpError');

const NAME_MAX_LENGTH = 500;
const DESCRIPTION_MAX_LENGTH = 5000;

// Enforce the field length limits on the server too, so they hold even when a
// request bypasses the admin form's maxLength inputs.
const validateFieldLengths = (data) => {
  if (data.name != null && String(data.name).length > NAME_MAX_LENGTH) {
    throw httpError(400, `Product name must be ${NAME_MAX_LENGTH} characters or less`);
  }
  if (data.description != null && String(data.description).length > DESCRIPTION_MAX_LENGTH) {
    throw httpError(400, `Product description must be ${DESCRIPTION_MAX_LENGTH} characters or less`);
  }
};

const parseJson = (value) => (typeof value === 'string' ? JSON.parse(value) : value);

// Shape a raw row into the API representation: JSON columns decoded, flags as booleans.
const mapProduct = (item) => ({
  ...item,
  materials: parseJson(item.materials),
  colors: parseJson(item.colors),
  sizes: parseJson(item.sizes),
  sizeCharts: parseJson(item.sizeCharts),
  sizeGuide: parseJson(item.sizeGuide),
  subImages: parseJson(item.subImages),
  isBestSeller: !!item.isBestSeller,
  isYouMayLike: !!item.isYouMayLike,
  isRelated: !!item.isRelated,
  showcaseQuantityActive: !!item.showcaseQuantityActive
});

const getProducts = async (options = {}) => {
  const result = await ProductModel.getAllProducts(options);
  return {
    data: result.data.map(mapProduct),
    totalCount: result.totalCount
  };
};

const getProductById = async (id) => {
  const item = await ProductModel.getProductById(id);
  return item ? mapProduct(item) : null;
};

const createProduct = async (data) => {
  if (!data.name || !data.name.trim()) {
    throw httpError(400, 'Product name is required');
  }
  if (!data.price || !data.price.trim()) {
    throw httpError(400, 'Product price is required');
  }
  if (!data.category || !data.category.trim()) {
    throw httpError(400, 'Product category is required');
  }
  validateFieldLengths(data);
  // The insert already returns the stored row, so map it directly instead of
  // re-selecting it (the row carries the image columns and is expensive to read).
  const created = await ProductModel.createProduct(data);
  return mapProduct(created);
};

const updateProduct = async (id, data) => {
  // Only the status column is needed to apply the out-of-stock rule below, so
  // check existence with a narrow select rather than loading the whole row.
  const current = await ProductModel.getProductStatusById(id);
  if (!current) {
    throw httpError(404, 'Product not found');
  }
  validateFieldLengths(data);

  // Pass through only the fields the caller actually sent: the model writes
  // just those columns, so a small change never rewrites the image columns.
  const payload = { ...data };
  const nextStatus = payload.status !== undefined ? payload.status : current.status;
  if (nextStatus === 'Out of Stock') {
    payload.showcaseQuantityActive = false;
  }

  const updated = await ProductModel.updateProduct(id, payload);
  return updated ? mapProduct(updated) : null;
};

const deleteProduct = async (id) => {
  const deleted = await ProductModel.deleteProduct(id);
  if (!deleted) {
    throw httpError(404, 'Product not found');
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
