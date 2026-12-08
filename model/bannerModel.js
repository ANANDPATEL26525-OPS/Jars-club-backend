const db = require('../config/db');

// Ensure the banners table exists (runs on server startup)
const createBannersTable = async () => {
  await db.query(`
    CREATE TABLE IF NOT EXISTS banners (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(150),
      image LONGTEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
};

const SELECT_FIELDS = 'id, name, image, created_at, updated_at';

// Get all banners (in insertion order)
const getAllBanners = async () => {
  const [rows] = await db.query(`SELECT ${SELECT_FIELDS} FROM banners ORDER BY id ASC`);
  return rows;
};

// Get a single banner by id
const getBannerById = async (id) => {
  const [rows] = await db.query(`SELECT ${SELECT_FIELDS} FROM banners WHERE id = ?`, [id]);
  return rows[0];
};

// Current banner count (used to enforce the max limit)
const countBanners = async () => {
  const [rows] = await db.query('SELECT COUNT(*) AS count FROM banners');
  return rows[0].count;
};

// Create a new banner
const createBanner = async (name, image) => {
  const [result] = await db.query(
    'INSERT INTO banners (name, image) VALUES (?, ?)',
    [name, image]
  );
  return getBannerById(result.insertId);
};

// Update an existing banner
const updateBanner = async (id, name, image) => {
  await db.query(
    'UPDATE banners SET name = ?, image = ? WHERE id = ?',
    [name, image, id]
  );
  return getBannerById(id);
};

// Delete a banner
const deleteBanner = async (id) => {
  const [result] = await db.query('DELETE FROM banners WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

module.exports = {
  createBannersTable,
  getAllBanners,
  getBannerById,
  countBanners,
  createBanner,
  updateBanner,
  deleteBanner,
};
