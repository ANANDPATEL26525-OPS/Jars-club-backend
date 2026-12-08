const VideoInquiryModel = require('../model/videoInquiryModel');
const httpError = require('../utils/httpError');

const VALID_STATUSES = ['Pending', 'Reviewed', 'Contacted', 'Closed'];

const getVideoInquiries = async (options = {}) => {
  return VideoInquiryModel.getAllVideoInquiries(options);
};

const getVideoInquiryById = async (id) => {
  return VideoInquiryModel.getVideoInquiryById(id);
};

const createVideoInquiry = async (data) => {
  if (!data.name || !String(data.name).trim()) {
    throw httpError(400, 'Name is required');
  }
  if (!data.email || !String(data.email).trim()) {
    throw httpError(400, 'Email is required');
  }
  if (!data.phone || !String(data.phone).trim()) {
    throw httpError(400, 'Mobile number is required');
  }

  const created = await VideoInquiryModel.createVideoInquiry({
    name: data.name,
    email: data.email,
    country: data.country,
    phone: data.phone,
    appointmentDate: data.appointmentDate,
    callTime: data.callTime,
    videoApp: data.videoApp,
    shoppingFor: data.shoppingFor,
    submittedDate:
      data.submittedDate ||
      data.date ||
      new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    status: data.status || 'Pending',
  });
  return created;
};

const updateVideoInquiryStatus = async (id, status) => {
  const existing = await VideoInquiryModel.getVideoInquiryById(id);
  if (!existing) {
    throw httpError(404, 'Inquiry not found');
  }
  if (!VALID_STATUSES.includes(status)) {
    throw httpError(400, 'Invalid inquiry status');
  }
  return VideoInquiryModel.updateVideoInquiryStatus(id, status);
};

const deleteVideoInquiry = async (id) => {
  const deleted = await VideoInquiryModel.deleteVideoInquiry(id);
  if (!deleted) {
    throw httpError(404, 'Inquiry not found');
  }
};

module.exports = {
  getVideoInquiries,
  getVideoInquiryById,
  createVideoInquiry,
  updateVideoInquiryStatus,
  deleteVideoInquiry,
};
