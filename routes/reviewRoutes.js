const express = require('express');
const router = express.Router();
const {
  getReviews,
  getProductReviews,
  createReview,
  updateReviewStatus,
  deleteReview
} = require('../controller/reviewController');

router.get('/', getReviews);
router.get('/product/:productId', getProductReviews);
router.post('/', createReview);
router.put('/:id', updateReviewStatus);
router.delete('/:id', deleteReview);

module.exports = router;
