const VideoInquiryService = require('../services/videoInquiryService');

const getVideoInquiries = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || null;
    const limit = parseInt(req.query.limit) || null;
    const search = req.query.search || null;
    const status = req.query.status || null;

    const result = await VideoInquiryService.getVideoInquiries({ page, limit, search, status });
    if (page && limit) {
      res.json({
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
      res.json({ success: true, data: result.data });
    }
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

const getVideoInquiryById = async (req, res) => {
  try {
    const data = await VideoInquiryService.getVideoInquiryById(req.params.id);
    if (!data) {
      return res.status(404).json({ success: false, message: 'Inquiry not found' });
    }
    res.json({ success: true, data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

const createVideoInquiry = async (req, res) => {
  try {
    const data = await VideoInquiryService.createVideoInquiry(req.body);
    res.status(201).json({ success: true, message: 'Video call request submitted successfully', data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

const updateVideoInquiryStatus = async (req, res) => {
  try {
    const data = await VideoInquiryService.updateVideoInquiryStatus(req.params.id, req.body.status);
    res.json({ success: true, message: 'Inquiry status updated successfully', data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

const deleteVideoInquiry = async (req, res) => {
  try {
    await VideoInquiryService.deleteVideoInquiry(req.params.id);
    res.json({ success: true, message: 'Inquiry deleted successfully' });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getVideoInquiries,
  getVideoInquiryById,
  createVideoInquiry,
  updateVideoInquiryStatus,
  deleteVideoInquiry,
};
