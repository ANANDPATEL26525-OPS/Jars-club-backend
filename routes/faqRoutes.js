const express = require('express');
const router = express.Router();
const {
  getFaqs,
  addFaq,
  updateFaq,
  deleteFaq,
} = require('../controller/faqController');

// FAQ routes (question + answer)
router.get('/', getFaqs);
router.post('/', addFaq);
router.put('/:id', updateFaq);
router.delete('/:id', deleteFaq);

module.exports = router;
