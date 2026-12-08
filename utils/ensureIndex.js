


const db = require('../config/db');

// MySQL has no "CREATE INDEX IF NOT EXISTS", so check the catalog first and skip
// when the index is already there. Safe to call on every boot.
//
// An index only changes how fast a query runs, never what it returns, so a
// failure here is logged and swallowed rather than blocking startup.
const ensureIndex = async (table, indexName, definition) => {
  try {
    const [rows] = await db.query(
      `SELECT 1 FROM information_schema.STATISTICS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND INDEX_NAME = ?
       LIMIT 1`,
      [table, indexName]
    );
    if (rows.length > 0) return false;

    await db.query(`CREATE INDEX \`${indexName}\` ON \`${table}\` ${definition}`);
    console.log(`   ↳ index ${indexName} created on ${table}`);
    return true;
  } catch (err) {
    console.error(`   ↳ could not create index ${indexName} on ${table}:`, err.message);
    return false;
  }
};

module.exports = ensureIndex;
