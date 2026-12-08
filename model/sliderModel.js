const db = require('../config/db');

// Ensure the sliders table exists (runs on server startup)
const createSlidersTable = async () => {
  await db.query(`
    CREATE TABLE IF NOT EXISTS sliders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(150) NOT NULL,
      image LONGTEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
};

// title is aliased to name to match the admin slider UI shape
const SELECT_FIELDS = 'id, title AS name, image, created_at, updated_at';

// Get all slides (newest first)
const getAllSliders = async () => {
  const [rows] = await db.query(
    `SELECT ${SELECT_FIELDS} FROM sliders ORDER BY id DESC`
  );
  return rows;
};

// Get a single slide by id
const getSliderById = async (id) => {
  const [rows] = await db.query(
    `SELECT ${SELECT_FIELDS} FROM sliders WHERE id = ?`,
    [id]
  );
  return rows[0];
};

// Create a new slide (title + image)
const createSlider = async (title, image) => {
  const [result] = await db.query(
    'INSERT INTO sliders (title, image) VALUES (?, ?)',
    [title, image]
  );
  return getSliderById(result.insertId);
};

// Update an existing slide
const updateSlider = async (id, title, image) => {
  await db.query(
    'UPDATE sliders SET title = ?, image = ? WHERE id = ?',
    [title, image, id]
  );
  return getSliderById(id);
};

// Delete a slide
const deleteSlider = async (id) => {
  const [result] = await db.query('DELETE FROM sliders WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

module.exports = {
  createSlidersTable,
  getAllSliders,
  getSliderById,
  createSlider,
  updateSlider,
  deleteSlider,
};
