const FaqService = require('../services/faqService');

// GET /api/faqs
const getFaqs = async (req, res) => {
  try {
    const data = await FaqService.getFaqs();
    res.json({ success: true, data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

// POST /api/faqs
const addFaq = async (req, res) => {
  try {
    const data = await FaqService.createFaq({
      question: req.body.question,
      answer: req.body.answer,
      tag: req.body.tag,
    });
    res.status(201).json({ success: true, message: 'FAQ added successfully', data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

// PUT /api/faqs/:id
const updateFaq = async (req, res) => {
  try {
    const data = await FaqService.updateFaq(req.params.id, {
      question: req.body.question,
      answer: req.body.answer,
      tag: req.body.tag,
    });
    res.json({ success: true, message: 'FAQ updated successfully', data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

// DELETE /api/faqs/:id
const deleteFaq = async (req, res) => {
  try {
    await FaqService.deleteFaq(req.params.id);
    res.json({ success: true, message: 'FAQ deleted successfully' });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getFaqs,
  addFaq,
  updateFaq,
  deleteFaq,
};
