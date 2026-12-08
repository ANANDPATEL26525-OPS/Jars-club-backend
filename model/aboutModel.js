const db = require('../config/db');

// Singleton row (id = 1) holding all editable content for the About Us page.
const createAboutTable = async () => {
  await db.query(`
    CREATE TABLE IF NOT EXISTS about_page (
      id INT PRIMARY KEY DEFAULT 1,
      experience_years VARCHAR(10),
      experience_heading TEXT,
      experience_para1 TEXT,
      experience_para2 TEXT,
      experience_highlight TEXT,
      experience_image_main LONGTEXT,
      experience_image_secondary LONGTEXT,
      stats JSON,
      stats_paragraph TEXT,
      banner_image LONGTEXT,
      commitment_label VARCHAR(255),
      commitment_quote TEXT,
      commitment_button_text VARCHAR(100),
      commitment_button_link VARCHAR(255),
      section_description TEXT,
      vision_items JSON,
      mission_items JSON,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  const [rows] = await db.query('SELECT id FROM about_page WHERE id = 1');
  if (rows.length === 0) {
    // Seed with the copy that currently lives hardcoded in the frontend.
    await db.query(
      `INSERT INTO about_page (
        id, experience_years, experience_heading, experience_para1, experience_para2, experience_highlight,
        experience_image_main, experience_image_secondary, stats, stats_paragraph, banner_image,
        commitment_label, commitment_quote, commitment_button_text, commitment_button_link,
        section_description, vision_items, mission_items
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        '16',
        "Jay Ambaji providing rare & beautiful items sourced both locally & globally",
        'We have worked hand-in-hand with a large scale of customers all over the world accomplishing a wide range of wardrobes and custom tailoring for 16+ years. Each of our creations represents our dedication to quality.',
        'Please browse through our boutique collection to see the difference we can bring to your wardrobe.',
        'Our comprehensive experience is the key to giving our clients the absolute best service.',
        'https://i.pinimg.com/1200x/18/52/71/1852713baa6b3b0456601c1dfeb7a741.jpg',
        'https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=400&auto=format&fit=crop',
        JSON.stringify([
          { value: '50+', label: 'Premium Brands' },
          { value: '16+', label: 'Years in Fashion' },
          { value: '10K+', label: 'Happy Customers' },
          { value: '100%', label: 'Good Service' },
        ]),
        'Jay Ambaji is a curated house of style, bringing together signature Bombay craftsmanship and elite international labels. We invite you to explore our physical boutique or connect with our personal shoppers online for custom tailoring.',
        'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1600&auto=format&fit=crop',
        'Our Commitment',
        "Bringing Bombay's premium labels and the world's finest international brands together, curated in one place with exceptional personal service.",
        'Contact Us',
        '/contact',
        'At Jay Ambaji, we curate elite labels. We bridge the gap between signature Bombay premium fashion houses and top international brands, creating a single, seamless destination. Every purchase is backed by our signature high-touch service and dedicated video call support.',
        JSON.stringify([
          "Handpicking Bombay's most premium labels.",
          'Curating elite international brands in one place.',
          'Revolutionizing high-end fashion accessibility.',
          'Providing customized, timeless fits for every style.',
        ]),
        JSON.stringify([
          'Delivering exceptional personalized client service.',
          'Bridging local craftsmanship with global trends.',
          'Ensuring seamless video shopping experiences.',
          'Building trust through transparent, premium quality.',
        ]),
      ]
    );
  }
};

// mysql2 returns JSON columns already parsed, but normalize defensively
// in case a driver upgrade or raw string ever slips through.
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
  stats: parseJsonField(row.stats, []),
  visionItems: parseJsonField(row.vision_items, []),
  missionItems: parseJsonField(row.mission_items, []),
});

const getAbout = async () => {
  const [rows] = await db.query('SELECT * FROM about_page WHERE id = 1');
  return rows[0] ? normalize(rows[0]) : null;
};

const updateAbout = async (fields) => {
  await db.query(
    `UPDATE about_page SET
      experience_years = ?,
      experience_heading = ?,
      experience_para1 = ?,
      experience_para2 = ?,
      experience_highlight = ?,
      experience_image_main = ?,
      experience_image_secondary = ?,
      stats = ?,
      stats_paragraph = ?,
      banner_image = ?,
      commitment_label = ?,
      commitment_quote = ?,
      commitment_button_text = ?,
      commitment_button_link = ?,
      section_description = ?,
      vision_items = ?,
      mission_items = ?
    WHERE id = 1`,
    [
      fields.experienceYears,
      fields.experienceHeading,
      fields.experiencePara1,
      fields.experiencePara2,
      fields.experienceHighlight,
      fields.experienceImageMain,
      fields.experienceImageSecondary,
      JSON.stringify(fields.stats || []),
      fields.statsParagraph,
      fields.bannerImage,
      fields.commitmentLabel,
      fields.commitmentQuote,
      fields.commitmentButtonText,
      fields.commitmentButtonLink,
      fields.sectionDescription,
      JSON.stringify(fields.visionItems || []),
      JSON.stringify(fields.missionItems || []),
    ]
  );
  return getAbout();
};

module.exports = {
  createAboutTable,
  getAbout,
  updateAbout,
};
