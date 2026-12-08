const express = require('express');
const router = express.Router();
const {
  getVideoInquiries,
  getVideoInquiryById,
  createVideoInquiry,
  updateVideoInquiryStatus,
  deleteVideoInquiry,
} = require('../controller/videoInquiryController');

router.get('/', getVideoInquiries);
router.get('/:id', getVideoInquiryById);
router.post('/', createVideoInquiry);
router.patch('/:id/status', updateVideoInquiryStatus);
router.delete('/:id', deleteVideoInquiry);

module.exports = router;
