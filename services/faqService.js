const FaqModel = require('../model/faqModel');
const httpError = require('../utils/httpError');

// Business logic for FAQs (question + answer).

const getFaqs = () => FaqModel.getAllFaqs();

const createFaq = async ({ question, answer, tag }) => {
  if (!question || !question.trim()) {
    throw httpError(400, 'Question is required');
  }
  if (!answer || !answer.trim()) {
    throw httpError(400, 'Answer is required');
  }
  return FaqModel.createFaq(question.trim(), answer.trim(), tag?.trim() || null);
};

const updateFaq = async (id, { question, answer, tag }) => {
  const existing = await FaqModel.getFaqById(id);
  if (!existing) {
    throw httpError(404, 'FAQ not found');
  }
  const newQuestion = question?.trim() || existing.question;
  const newAnswer = answer?.trim() || existing.answer;
  const newTag = tag !== undefined ? tag?.trim() || null : existing.tag;
  return FaqModel.updateFaq(id, newQuestion, newAnswer, newTag);
};

const deleteFaq = async (id) => {
  const deleted = await FaqModel.deleteFaq(id);
  if (!deleted) {
    throw httpError(404, 'FAQ not found');
  }
};

module.exports = {
  getFaqs,
  createFaq,
  updateFaq,
  deleteFaq,
};
