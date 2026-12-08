const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const Review = sequelize.define('Review', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  productId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  productName: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  productImage: {
    type: DataTypes.TEXT('long'),
    allowNull: true,
  },
  customerName: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  customerEmail: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  rating: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  title: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  comment: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  date: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  status: {
    type: DataTypes.STRING(50),
    defaultValue: 'Pending',
  }
}, {
  tableName: 'reviews',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  // Declared on the model so sync({ alter: true }) creates and keeps them.
  indexes: [
    // Product page: WHERE productId = ? AND status = 'Approved'.
    { name: 'idx_reviews_product_status', fields: ['productId', 'status'] },
    // Admin list filtered by status alone (the composite above cannot serve it).
    { name: 'idx_reviews_status', fields: ['status'] },
  ],
});

const createReviewsTable = async () => {
  try {
    await Review.sync({ alter: true });
  } catch (err) {
    console.error("Error syncing reviews table with Sequelize:", err);
    throw err;
  }
};

const getAllReviews = async (options = {}) => {
  const { page, limit, status, search } = options;
  const where = {};
  if (status && status !== 'All') {
    where.status = status;
  }
  if (search) {
    const { Op } = require('sequelize');
    where[Op.or] = [
      { productName: { [Op.like]: `%${search}%` } },
      { customerName: { [Op.like]: `%${search}%` } },
      { comment: { [Op.like]: `%${search}%` } }
    ];
  }

  if (page && limit) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Review.findAndCountAll({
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

  const rows = await Review.findAll({
    where,
    order: [['id', 'DESC']]
  });
  return {
    data: rows.map(r => r.get({ plain: true })),
    totalCount: rows.length
  };
};

const getReviewById = async (id) => {
  const row = await Review.findByPk(id);
  return row ? row.get({ plain: true }) : null;
};

const getApprovedReviewsByProductId = async (productId) => {
  const rows = await Review.findAll({
    where: { productId, status: 'Approved' },
    order: [['id', 'DESC']]
  });
  return rows.map(r => r.get({ plain: true }));
};

const createReview = async (data) => {
  const row = await Review.create({
    productId: data.productId,
    productName: data.productName,
    productImage: data.productImage || null,
    customerName: data.customerName,
    customerEmail: data.customerEmail,
    rating: data.rating,
    title: data.title || null,
    comment: data.comment,
    date: data.date || new Date().toISOString().split('T')[0],
    status: data.status || 'Pending'
  });
  return row.get({ plain: true });
};

const updateReviewStatus = async (id, status) => {
  await Review.update({ status }, { where: { id } });
  return getReviewById(id);
};

const deleteReview = async (id) => {
  const result = await Review.destroy({ where: { id } });
  return result > 0;
};

module.exports = {
  createReviewsTable,
  getAllReviews,
  getReviewById,
  getApprovedReviewsByProductId,
  createReview,
  updateReviewStatus,
  deleteReview
};
