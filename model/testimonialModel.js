const db = require('../config/db');

// Ensure the testimonials table exists (runs on server startup)
const createTestimonialsTable = async () => {
  await db.query(`
    CREATE TABLE IF NOT EXISTS testimonials (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(150) NOT NULL,
      time_label VARCHAR(100),
      rating INT DEFAULT 5,
      avatar LONGTEXT,
      text TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  const [rows] = await db.query('SELECT COUNT(*) AS count FROM testimonials');
  if (rows[0].count === 0) {
    // Seed with the copy that currently lives hardcoded in the frontend.
    const seed = [
      ['Karan', '1 week ago', 5, 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=150&auto=format&fit=crop', 'My buying experience is so nice, and received me very politely. Riding experience is also very good. Very good performance. I never experienced such a kind of performance. Very good service.'],
      ['Catherine', '10 days ago', 5, 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop', "I love my kids' wear purchases and the customer service is excellent. They respond in a timely manner with loads of details about sizes, fabrics and washing instructions."],
      ['Peter', '2 weeks ago', 5, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop', 'Visited the store last week. Products are amazing, particularly the organic cotton sweaters. My kids took a few trials and loved the soft feel. Customizations are great!'],
      ['Rohan', '3 weeks ago', 5, 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?q=80&w=150&auto=format&fit=crop', "Excellent quality clothing that doesn't fade after washes! The design is extremely minimal and chic. Highly recommended for parents looking for high quality clothes."],
    ];
    for (const row of seed) {
      await db.query(
        'INSERT INTO testimonials (name, time_label, rating, avatar, text) VALUES (?, ?, ?, ?, ?)',
        row
      );
    }
  }
};

const SELECT_FIELDS = 'id, name, time_label, rating, avatar, text, created_at, updated_at';

const getAllTestimonials = async () => {
  const [rows] = await db.query(`SELECT ${SELECT_FIELDS} FROM testimonials ORDER BY id ASC`);
  return rows;
};

const getTestimonialById = async (id) => {
  const [rows] = await db.query(`SELECT ${SELECT_FIELDS} FROM testimonials WHERE id = ?`, [id]);
  return rows[0];
};

const createTestimonial = async (name, timeLabel, rating, avatar, text) => {
  const [result] = await db.query(
    'INSERT INTO testimonials (name, time_label, rating, avatar, text) VALUES (?, ?, ?, ?, ?)',
    [name, timeLabel, rating, avatar, text]
  );
  return getTestimonialById(result.insertId);
};

const updateTestimonial = async (id, name, timeLabel, rating, avatar, text) => {
  await db.query(
    'UPDATE testimonials SET name = ?, time_label = ?, rating = ?, avatar = ?, text = ? WHERE id = ?',
    [name, timeLabel, rating, avatar, text, id]
  );
  return getTestimonialById(id);
};

const deleteTestimonial = async (id) => {
  const [result] = await db.query('DELETE FROM testimonials WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

module.exports = {
  createTestimonialsTable,
  getAllTestimonials,
  getTestimonialById,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
};
