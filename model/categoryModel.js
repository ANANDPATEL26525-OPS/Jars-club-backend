const db = require('../config/db');

// Compact category ids so they run 1..n (removing gaps left by deleted rows,
// e.g. ids starting at 7). Categories are referenced by name elsewhere
// (sub categories & products), so renumbering ids is safe.
const normalizeCategoryIds = async () => {
  const [rows] = await db.query('SELECT id FROM categories ORDER BY id ASC');
  if (rows.length === 0) return;
  const alreadySequential = rows.every((r, i) => r.id === i + 1);
  if (alreadySequential) return;

  // Shift out of the way first to avoid primary-key collisions, then re-assign 1..n.
  await db.query('UPDATE categories SET id = id + 100000');
  const [shifted] = await db.query('SELECT id FROM categories ORDER BY id ASC');
  let next = 1;
  for (const r of shifted) {
    await db.query('UPDATE categories SET id = ? WHERE id = ?', [next, r.id]);
    next++;
  }
  await db.query(`ALTER TABLE categories AUTO_INCREMENT = ${Number(next)}`);
};

// Ensure the categories table exists (runs on server startup)
const createCategoriesTable = async () => {
  await db.query(`
    CREATE TABLE IF NOT EXISTS categories (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      image LONGTEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  try {
    await normalizeCategoryIds();
  } catch (err) {
    console.error('Error normalizing category ids:', err);
  }
};

// Get all categories (newest first)
const getAllCategories = async () => {
  const [rows] = await db.query('SELECT * FROM categories ORDER BY id DESC');
  return rows;
};

// Get a single category by id
const getCategoryById = async (id) => {
  const [rows] = await db.query('SELECT * FROM categories WHERE id = ?', [id]);
  return rows[0];
};

// Create a new main category (title + image)
const createCategory = async (name, image) => {
  const [result] = await db.query(
    'INSERT INTO categories (name, image) VALUES (?, ?)',
    [name, image]
  );
  return getCategoryById(result.insertId);
};

// Update an existing category
const updateCategory = async (id, name, image) => {
  await db.query(
    'UPDATE categories SET name = ?, image = ? WHERE id = ?',
    [name, image, id]
  );
  return getCategoryById(id);
};

// Delete a category
const deleteCategory = async (id) => {
  const [result] = await db.query('DELETE FROM categories WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

module.exports = {
  createCategoriesTable,
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
