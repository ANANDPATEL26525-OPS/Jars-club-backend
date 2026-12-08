const CategoryModel = require('../model/categoryModel');
const SubCategoryModel = require('../model/subCategoryModel');
const ProductModel = require('../model/productModel');
const httpError = require('../utils/httpError');

// Business logic for main categories. Controllers pass plain data;
// services validate and orchestrate the model (data access).

const getCategories = () => CategoryModel.getAllCategories();

const createCategory = async ({ name, image }) => {
  if (!name || !name.trim()) {
    throw httpError(400, 'Category name is required');
  }
  return CategoryModel.createCategory(name.trim(), image || '');
};

const updateCategory = async (id, { name, image, hasNewImage }) => {
  const existing = await CategoryModel.getCategoryById(id);
  if (!existing) {
    throw httpError(404, 'Category not found');
  }
  const newName = name?.trim() || existing.name;
  const newImage = hasNewImage ? image : existing.image;
  return CategoryModel.updateCategory(id, newName, newImage);
};

// When cascade is true, also remove the category's sub categories and every
// product linked to this category (matched by category name).
const deleteCategory = async (id, { cascade = false } = {}) => {
  const existing = await CategoryModel.getCategoryById(id);
  if (!existing) {
    throw httpError(404, 'Category not found');
  }
  if (cascade) {
    await ProductModel.deleteProductsByCategory(existing.name);
    await SubCategoryModel.deleteSubCategoriesByParent(existing.name);
  }
  const deleted = await CategoryModel.deleteCategory(id);
  if (!deleted) {
    throw httpError(404, 'Category not found');
  }
};

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
