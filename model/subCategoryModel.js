const db = require('../config/db');
const ensureIndex = require('../utils/ensureIndex');

// Compact subcategory ids so they run 1..n (removing gaps left by deleted rows).
// Sub categories are referenced by name elsewhere, so renumbering ids is safe.
const normalizeSubCategoryIds = async () => {
  const [rows] = await db.query('SELECT id FROM subcategories ORDER BY id ASC');
  if (rows.length === 0) return;
  const alreadySequential = rows.every((r, i) => r.id === i + 1);
  if (alreadySequential) return;

  // Shift out of the way first to avoid primary-key collisions, then re-assign 1..n.
  await db.query('UPDATE subcategories SET id = id + 100000');
  const [shifted] = await db.query('SELECT id FROM subcategories ORDER BY id ASC');
  let next = 1;
  for (const r of shifted) {
    await db.query('UPDATE subcategories SET id = ? WHERE id = ?', [next, r.id]);
    next++;
  }
  await db.query(`ALTER TABLE subcategories AUTO_INCREMENT = ${Number(next)}`);
};

// Ensure the subcategories table exists (runs on server startup)
const createSubCategoriesTable = async () => {
  await db.query(`
    CREATE TABLE IF NOT EXISTS subcategories (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      main_category VARCHAR(100) NOT NULL,
      image LONGTEXT,
      in_collection TINYINT(1) NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  // Migration: add the in_collection column for tables created before this
  // feature. Ignore the "duplicate column" error when it already exists.
  try {
    await db.query(
      'ALTER TABLE subcategories ADD COLUMN in_collection TINYINT(1) NOT NULL DEFAULT 0'
    );
  } catch (err) {
    if (err.code !== 'ER_DUP_FIELDNAME') throw err;
  }
  try {
    await normalizeSubCategoryIds();
  } catch (err) {
    console.error('Error normalizing subcategory ids:', err);
  }
  // Serves the parent-category filter and the cascade delete by main category.
  await ensureIndex('subcategories', 'idx_subcategories_main_category', '(`main_category`)');
};

// main_category is aliased to parentCategory to match the admin UI shape;
// in_collection controls whether the subcategory shows in the homepage collection list
const SELECT_FIELDS =
  'id, name, main_category AS parentCategory, image, in_collection AS inCollection, created_at, updated_at';

// Get all sub categories (newest first)
const getAllSubCategories = async (options = {}) => {
  const { page, limit, search, parentCategory } = options;
  let queryStr = `SELECT ${SELECT_FIELDS} FROM subcategories`;
  let countQueryStr = `SELECT COUNT(*) AS count FROM subcategories`;
  let conditions = [];
  let params = [];

  if (parentCategory && parentCategory !== 'all') {
    conditions.push('main_category = ?');
    params.push(parentCategory);
  }
  if (search) {
    conditions.push('(name LIKE ? OR main_category LIKE ?)');
    const term = `%${search}%`;
    params.push(term, term);
  }

  if (conditions.length > 0) {
    const whereClause = ' WHERE ' + conditions.join(' AND ');
    queryStr += whereClause;
    countQueryStr += whereClause;
  }

  queryStr += ' ORDER BY id DESC';

  if (page && limit) {
    const offset = (page - 1) * limit;
    const [[{ count }]] = await db.query(countQueryStr, params);
    queryStr += ' LIMIT ? OFFSET ?';
    const [rows] = await db.query(queryStr, [...params, parseInt(limit), parseInt(offset)]);
    return { data: rows, totalCount: count };
  }

  const [rows] = await db.query(queryStr, params);
  return { data: rows, totalCount: rows.length };
};

// Get a single sub category by id
const getSubCategoryById = async (id) => {
  const [rows] = await db.query(
    `SELECT ${SELECT_FIELDS} FROM subcategories WHERE id = ?`,
    [id]
  );
  return rows[0];
};

// Create a new sub category (name + main category + image + collection flag)
const createSubCategory = async (name, parentCategory, image, inCollection = 0) => {
  const [result] = await db.query(
    'INSERT INTO subcategories (name, main_category, image, in_collection) VALUES (?, ?, ?, ?)',
    [name, parentCategory, image, inCollection ? 1 : 0]
  );
  return getSubCategoryById(result.insertId);
};

// Update an existing sub category
const updateSubCategory = async (id, name, parentCategory, image, inCollection = 0) => {
  await db.query(
    'UPDATE subcategories SET name = ?, main_category = ?, image = ?, in_collection = ? WHERE id = ?',
    [name, parentCategory, image, inCollection ? 1 : 0, id]
  );
  return getSubCategoryById(id);
};

// Delete a sub category
const deleteSubCategory = async (id) => {
  const [result] = await db.query('DELETE FROM subcategories WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

// Delete all sub categories under a given main category (used on cascade delete)
const deleteSubCategoriesByParent = async (parentCategory) => {
  const [result] = await db.query(
    'DELETE FROM subcategories WHERE main_category = ?',
    [parentCategory]
  );
  return result.affectedRows;
};

module.exports = {
  createSubCategoriesTable,
  getAllSubCategories,
  getSubCategoryById,
  createSubCategory,
  updateSubCategory,
  deleteSubCategory,
  deleteSubCategoriesByParent,
};
