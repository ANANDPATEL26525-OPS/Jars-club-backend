const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const Product = sequelize.define('Product', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING(500),
    allowNull: false,
  },
  price: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  comparePrice: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  showcaseQuantity: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  totalQuantity: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  category: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  subCategory: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  careInstruction: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  countryOfOrigin: {
    type: DataTypes.STRING(255),
    defaultValue: 'India',
  },
  materials: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  packageContents: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  colors: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  sizes: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  sizeCharts: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  sizeGuide: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  returnPolicy: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  shipping: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  shippingCharge: {
    type: DataTypes.STRING(50),
    defaultValue: '0',
  },
  image: {
    type: DataTypes.TEXT('long'),
    allowNull: true,
  },
  subImages: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  color: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  status: {
    type: DataTypes.STRING(50),
    defaultValue: 'Active',
  },
  isBestSeller: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  isYouMayLike: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  isRelated: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  showcaseQuantityActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  rating: {
    type: DataTypes.DECIMAL(2, 1),
    defaultValue: 5.0,
  },
  sku: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  barcode: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  qrCode: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
}, {
  tableName: 'products',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  // Declared on the model so sync({ alter: true }) creates and keeps them.
  // The name/category LIKE '%term%' search cannot use an index (a leading
  // wildcard defeats a B-tree), so only the equality filters are covered.
  indexes: [
    // Category filtering, and the cascade delete by category. The leading
    // column also serves a category-only filter.
    { name: 'idx_products_category_sub', fields: ['category', 'subCategory'] },
    // Sub category filtering on its own.
    { name: 'idx_products_subcategory', fields: ['subCategory'] },
  ],
});

// Compact product ids so they run 1..n (removing gaps left by deleted rows).
// Products are referenced by name/snapshot elsewhere, so renumbering ids is safe.
const normalizeProductIds = async () => {
  const [rows] = await sequelize.query('SELECT id FROM products ORDER BY id ASC');
  if (!rows || rows.length === 0) {
    // Empty table: reset the counter so the next product starts from 1.
    await sequelize.query('ALTER TABLE products AUTO_INCREMENT = 1');
    return;
  }
  const alreadySequential = rows.every((r, i) => Number(r.id) === i + 1);
  if (alreadySequential) return;

  // Shift out of the way first to avoid primary-key collisions, then re-assign 1..n.
  await sequelize.query('UPDATE products SET id = id + 100000');
  const [shifted] = await sequelize.query('SELECT id FROM products ORDER BY id ASC');
  let next = 1;
  for (const r of shifted) {
    await sequelize.query('UPDATE products SET id = ? WHERE id = ?', { replacements: [next, r.id] });
    next++;
  }
  await sequelize.query(`ALTER TABLE products AUTO_INCREMENT = ${Number(next)}`);
};

const createProductsTable = async () => {
  try {
    await Product.sync({ alter: true });
    await normalizeProductIds();
  } catch (err) {
    console.error("Error syncing products table with Sequelize:", err);
    throw err;
  }
};

const getAllProducts = async (options = {}) => {
  const { page, limit, search, category, subCategory } = options;
  const where = {};
  if (category && category !== 'all') {
    where.category = category;
  }
  if (subCategory && subCategory !== 'all') {
    where.subCategory = subCategory;
  }
  if (search) {
    const { Op } = require('sequelize');
    where[Op.or] = [
      { name: { [Op.like]: `%${search}%` } },
      { category: { [Op.like]: `%${search}%` } },
      { subCategory: { [Op.like]: `%${search}%` } }
    ];
  }

  if (page && limit) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Product.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['id', 'DESC']]
    });
    return {
      data: rows.map(r => r.get({ plain: true })),
      totalCount: count
    };
  }

  const rows = await Product.findAll({
    where,
    order: [['id', 'DESC']]
  });
  return {
    data: rows.map(r => r.get({ plain: true })),
    totalCount: rows.length
  };
};

const getProductById = async (id) => {
  const row = await Product.findByPk(id);
  return row ? row.get({ plain: true }) : null;
};

// Narrow lookup used to check a product exists without reading the image
// columns, which hold the full artwork and dominate the cost of a row read.
const getProductStatusById = async (id) => {
  const row = await Product.findByPk(id, { attributes: ['id', 'status'] });
  return row ? row.get({ plain: true }) : null;
};

// Every column writable from request data, with how each value is normalized.
const WRITABLE_FIELDS = {
  name: (v) => v,
  price: (v) => v,
  comparePrice: (v) => v || null,
  showcaseQuantity: (v) => v || null,
  totalQuantity: (v) => v || null,
  category: (v) => v,
  subCategory: (v) => v || null,
  description: (v) => v || null,
  careInstruction: (v) => v || null,
  countryOfOrigin: (v) => v || 'India',
  materials: (v) => v || [],
  packageContents: (v) => v || null,
  colors: (v) => v || [],
  sizes: (v) => v || [],
  sizeCharts: (v) => v || {},
  sizeGuide: (v) => v || {},
  returnPolicy: (v) => v || null,
  shipping: (v) => v || null,
  shippingCharge: (v) => v || '0',
  image: (v) => v || null,
  subImages: (v) => v || [],
  color: (v) => v || null,
  status: (v) => v || 'Active',
  isBestSeller: (v) => !!v,
  isYouMayLike: (v) => !!v,
  isRelated: (v) => !!v,
  showcaseQuantityActive: (v) => !!v,
  rating: (v) => (v != null && v !== '' ? Number(v) : 5),
  sku: (v) => v || null,
  barcode: (v) => v || null,
  qrCode: (v) => v || null,
};

// Build the column values to write. A create fills every column so the defaults
// above apply; an update takes only the fields the caller actually sent, so
// changing one flag does not rewrite the large image columns alongside it.
const buildColumnValues = (data, { partial }) =>
  Object.entries(WRITABLE_FIELDS).reduce((values, [field, normalize]) => {
    if (!partial || Object.prototype.hasOwnProperty.call(data, field)) {
      values[field] = normalize(data[field]);
    }
    return values;
  }, {});

const createProduct = async (data) => {
  const row = await Product.create(buildColumnValues(data, { partial: false }));
  return row.get({ plain: true });
};

const updateProduct = async (id, data) => {
  const values = buildColumnValues(data, { partial: true });
  if (Object.keys(values).length > 0) {
    await Product.update(values, { where: { id } });
  }
  return getProductById(id);
};

const deleteProduct = async (id) => {
  const result = await Product.destroy({
    where: { id }
  });
  // Compact ids (and reset the counter) so ids stay 1..n after a deletion.
  await normalizeProductIds();
  return result > 0;
};

// Delete every product belonging to a main category (matched by category name).
const deleteProductsByCategory = async (category) => {
  const result = await Product.destroy({ where: { category } });
  await normalizeProductIds();
  return result;
};

// Delete every product belonging to a sub category. Match on both the main
// category and sub category name so sub categories that share a name under a
// different parent are not affected.
const deleteProductsBySubCategory = async (category, subCategory) => {
  const where = { subCategory };
  if (category) where.category = category;
  const result = await Product.destroy({ where });
  await normalizeProductIds();
  return result;
};

module.exports = {
  createProductsTable,
  getAllProducts,
  getProductById,
  getProductStatusById,
  createProduct,
  updateProduct,
  deleteProduct,
  deleteProductsByCategory,
  deleteProductsBySubCategory,
};
