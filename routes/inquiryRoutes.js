const express = require('express');
const router = express.Router();
const {
  getInquiries,
  getInquiryById,
  createInquiry,
  updateInquiryStatus,
  deleteInquiry,
} = require('../controller/inquiryController');

router.get('/', getInquiries);
router.get('/:id', getInquiryById);
router.post('/', createInquiry);
router.patch('/:id/status', updateInquiryStatus);
router.delete('/:id', deleteInquiry);

module.exports = router;
