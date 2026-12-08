const SubCategoryModel = require('../model/subCategoryModel');
const ProductModel = require('../model/productModel');
const httpError = require('../utils/httpError');

// Business logic for sub categories. Controllers pass plain data;
// services validate and orchestrate the model (data access).

// Coerce the various truthy shapes (boolean, 1/0, "true"/"false") to a boolean.
const toBool = (v) => v === true || v === 1 || v === '1' || v === 'true';

const getSubCategories = async (options = {}) => {
  const result = await SubCategoryModel.getAllSubCategories(options);
  const mappedData = result.data.map((row) => ({ ...row, inCollection: !!row.inCollection }));
  return {
    data: mappedData,
    totalCount: result.totalCount
  };
};

const createSubCategory = async ({ name, parentCategory, image, inCollection }) => {
  if (!name || !name.trim()) {
    throw httpError(400, 'Sub category name is required');
  }
  if (!parentCategory || !parentCategory.trim()) {
    throw httpError(400, 'Main category is required');
  }
  const created = await SubCategoryModel.createSubCategory(
    name.trim(),
    parentCategory.trim(),
    image || '',
    toBool(inCollection)
  );
  return { ...created, inCollection: !!created.inCollection };
};

const updateSubCategory = async (id, { name, parentCategory, image, hasNewImage, inCollection }) => {
  const existing = await SubCategoryModel.getSubCategoryById(id);
  if (!existing) {
    throw httpError(404, 'Sub category not found');
  }
  const newName = name?.trim() || existing.name;
  const newParent = parentCategory?.trim() || existing.parentCategory;
  const newImage = hasNewImage ? image : existing.image;
  // Preserve the existing flag when the request omits it (e.g. edit form),
  // apply the new value when provided (e.g. the collection toggle).
  const newInCollection =
    inCollection === undefined || inCollection === null
      ? existing.inCollection
      : toBool(inCollection);
  const updated = await SubCategoryModel.updateSubCategory(id, newName, newParent, newImage, newInCollection);
  return { ...updated, inCollection: !!updated.inCollection };
};

// When deleteProducts is true, also remove every product linked to this sub
// category (matched by main category + sub category name).
const deleteSubCategory = async (id, { deleteProducts = false } = {}) => {
  const existing = await SubCategoryModel.getSubCategoryById(id);
  if (!existing) {
    throw httpError(404, 'Sub category not found');
  }
  if (deleteProducts) {
    await ProductModel.deleteProductsBySubCategory(existing.parentCategory, existing.name);
  }
  const deleted = await SubCategoryModel.deleteSubCategory(id);
  if (!deleted) {
    throw httpError(404, 'Sub category not found');
  }
};

module.exports = {
  getSubCategories,
  createSubCategory,
  updateSubCategory,
  deleteSubCategory,
};
