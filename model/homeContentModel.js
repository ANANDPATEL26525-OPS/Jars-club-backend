const db = require('../config/db');

// Singleton row (id = 1) holding the editable home page content that has
// no other admin-managed backing (marquee strip + "Our Mission" section).
const createHomeContentTable = async () => {
  await db.query(`
    CREATE TABLE IF NOT EXISTS home_content (
      id INT PRIMARY KEY DEFAULT 1,
      marquee_items JSON,
      mission_label VARCHAR(255),
      mission_quote TEXT,
      mission_button_text VARCHAR(100),
      mission_button_link VARCHAR(255),
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  const [rows] = await db.query('SELECT id FROM home_content WHERE id = 1');
  if (rows.length === 0) {
    // Seed with the copy that currently lives hardcoded in the frontend.
    await db.query(
      `INSERT INTO home_content (
        id, marquee_items, mission_label, mission_quote, mission_button_text, mission_button_link
      ) VALUES (1, ?, ?, ?, ?, ?)`,
      [
        JSON.stringify([
          'NEW SUMMER ARRIVALS',
          '100% ORGANIC COTTON',
          'EASY 30-DAYS RETURNS',
          'UNIQUE & PLAYFUL DESIGNS',
        ]),
        'OUR MISSION',
        'Crafting timeless collections for little dreamers, where premium organic fabrics meet playful designs with a gentle touch.',
        'Discover Our Story',
        '/about',
      ]
    );
  }
};

const parseJsonField = (value, fallback) => {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch {
      return fallback;
    }
  }
  return fallback;
};

const normalize = (row) => ({
  ...row,
  marqueeItems: parseJsonField(row.marquee_items, []),
});

const getHomeContent = async () => {
  const [rows] = await db.query('SELECT * FROM home_content WHERE id = 1');
  return rows[0] ? normalize(rows[0]) : null;
};

const updateHomeContent = async (fields) => {
  await db.query(
    `UPDATE home_content SET
      marquee_items = ?,
      mission_label = ?,
      mission_quote = ?,
      mission_button_text = ?,
      mission_button_link = ?
    WHERE id = 1`,
    [
      JSON.stringify(fields.marqueeItems || []),
      fields.missionLabel,
      fields.missionQuote,
      fields.missionButtonText,
      fields.missionButtonLink,
    ]
  );
  return getHomeContent();
};

module.exports = {
  createHomeContentTable,
  getHomeContent,
  updateHomeContent,
};
