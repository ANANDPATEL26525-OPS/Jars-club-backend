const db = require('../config/db');
const ensureIndex = require('../utils/ensureIndex');

// Ensure the blogs table exists (runs on server startup)
const createBlogsTable = async () => {
  await db.query(`
    CREATE TABLE IF NOT EXISTS blogs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      heading VARCHAR(500) NOT NULL,
      subheading VARCHAR(500) DEFAULT NULL,
      description TEXT NOT NULL,
      date VARCHAR(50) NOT NULL,
      image LONGTEXT DEFAULT NULL,
      tag VARCHAR(255) DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  // Matches the listing's ORDER BY date DESC, id DESC so it can be read
  // straight off the index instead of sorting the whole table.
  await ensureIndex('blogs', 'idx_blogs_date_id', '(`date` DESC, `id` DESC)');
};

const SELECT_FIELDS = 'id, heading, subheading, description, date, image, tag, created_at, updated_at';

const getAllBlogs = async () => {
  const [rows] = await db.query(`SELECT ${SELECT_FIELDS} FROM blogs ORDER BY date DESC, id DESC`);
  return rows;
};

const getBlogById = async (id) => {
  const [rows] = await db.query(`SELECT ${SELECT_FIELDS} FROM blogs WHERE id = ?`, [id]);
  return rows[0];
};

const createBlog = async (heading, subheading, description, date, image, tag) => {
  const [result] = await db.query(
    'INSERT INTO blogs (heading, subheading, description, date, image, tag) VALUES (?, ?, ?, ?, ?, ?)',
    [heading, subheading || null, description, date, image || null, tag || null]
  );
  return getBlogById(result.insertId);
};

const updateBlog = async (id, heading, subheading, description, date, image, tag) => {
  await db.query(
    'UPDATE blogs SET heading = ?, subheading = ?, description = ?, date = ?, image = ?, tag = ? WHERE id = ?',
    [heading, subheading || null, description, date, image || null, tag || null, id]
  );
  return getBlogById(id);
};

const deleteBlog = async (id) => {
  const [result] = await db.query('DELETE FROM blogs WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

module.exports = {
  createBlogsTable,
  getAllBlogs,
  getBlogById,
  createBlog,
  updateBlog,
  deleteBlog,
};
