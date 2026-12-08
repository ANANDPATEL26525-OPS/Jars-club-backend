const InquiryService = require('../services/inquiryService');

const getInquiries = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || null;
    const limit = parseInt(req.query.limit) || null;
    const search = req.query.search || null;

    const result = await InquiryService.getInquiries({ page, limit, search });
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

const getInquiryById = async (req, res) => {
  try {
    const data = await InquiryService.getInquiryById(req.params.id);
    if (!data) {
      return res.status(404).json({ success: false, message: 'Inquiry not found' });
    }
    res.json({ success: true, data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

const createInquiry = async (req, res) => {
  try {
    const data = await InquiryService.createInquiry(req.body);
    res.status(201).json({ success: true, message: 'Inquiry submitted successfully', data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

const updateInquiryStatus = async (req, res) => {
  try {
    const data = await InquiryService.updateInquiryStatus(req.params.id, req.body.status);
    res.json({ success: true, message: 'Inquiry status updated successfully', data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

const deleteInquiry = async (req, res) => {
  try {
    await InquiryService.deleteInquiry(req.params.id);
    res.json({ success: true, message: 'Inquiry deleted successfully' });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getInquiries,
  getInquiryById,
  createInquiry,
  updateInquiryStatus,
  deleteInquiry,
};
