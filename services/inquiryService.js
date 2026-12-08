const InquiryModel = require('../model/inquiryModel');
const httpError = require('../utils/httpError');

const VALID_STATUSES = ['Unread', 'Read'];

const getInquiries = async (options = {}) => {
  return InquiryModel.getAllInquiries(options);
};

const getInquiryById = async (id) => {
  return InquiryModel.getInquiryById(id);
};

const createInquiry = async (data) => {
  if (!data.name || !String(data.name).trim()) {
    throw httpError(400, 'Name is required');
  }
  if (!data.email || !String(data.email).trim()) {
    throw httpError(400, 'Email is required');
  }
  if (!data.mobile || !String(data.mobile).trim()) {
    throw httpError(400, 'Mobile number is required');
  }

  const created = await InquiryModel.createInquiry({
    name: data.name,
    email: data.email,
    country: data.country,
    mobile: data.mobile,
    subject: data.subject,
    queryAs: data.queryAs,
    queryFor: data.queryFor,
    description: data.description,
    submittedDate:
      data.submittedDate ||
      data.date ||
      new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    status: data.status || 'Unread',
  });
  return created;
};

const updateInquiryStatus = async (id, status) => {
  const existing = await InquiryModel.getInquiryById(id);
  if (!existing) {
    throw httpError(404, 'Inquiry not found');
  }
  if (!VALID_STATUSES.includes(status)) {
    throw httpError(400, 'Invalid inquiry status');
  }
  return InquiryModel.updateInquiryStatus(id, status);
};

const deleteInquiry = async (id) => {
  const deleted = await InquiryModel.deleteInquiry(id);
  if (!deleted) {
    throw httpError(404, 'Inquiry not found');
  }
};

module.exports = {
  getInquiries,
  getInquiryById,
  createInquiry,
  updateInquiryStatus,
  deleteInquiry,
};
