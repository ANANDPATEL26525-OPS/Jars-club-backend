const ReviewModel = require('../model/reviewModel');

const getReviews = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || null;
    const limit = parseInt(req.query.limit) || null;
    const status = req.query.status || null;
    const search = req.query.search || null;

    const result = await ReviewModel.getAllReviews({ page, limit, status, search });
    if (page && limit) {
      res.status(200).json({
        success: true,
        data: result.data,
        pagination: {
          page,
          limit,
          totalPages: Math.ceil(result.totalCount / limit),
          totalItems: result.totalCount
        }
      });
    } else {
      res.status(200).json({ success: true, data: result.data });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;
    const data = await ReviewModel.getApprovedReviewsByProductId(productId);
    res.status(200).json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const createReview = async (req, res) => {
  try {
    const { productId, productName, productImage, customerName, customerEmail, rating, title, comment } = req.body;
    if (!productId || !productName || !customerName || !customerEmail || !rating || !comment) {
      return res.status(400).json({ success: false, message: "Missing required review fields" });
    }
    const created = await ReviewModel.createReview({
      productId,
      productName,
      productImage,
      customerName,
      customerEmail,
      rating,
      title,
      comment,
      status: 'Pending' // Always pending approval on submission
    });
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const updateReviewStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ success: false, message: "Missing status field" });
    }
    const updated = await ReviewModel.updateReviewStatus(id, status);
    if (!updated) {
      return res.status(404).json({ success: false, message: "Review not found" });
    }
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const deleteReview = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await ReviewModel.deleteReview(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Review not found" });
    }
    res.status(200).json({ success: true, message: "Review deleted successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getReviews,
  getProductReviews,
  createReview,
  updateReviewStatus,
  deleteReview
};
