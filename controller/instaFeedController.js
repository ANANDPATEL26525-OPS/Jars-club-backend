const InstaFeedService = require('../services/instaFeedService');

// Resolve the image value from the request: uploaded file takes priority,
// otherwise accept an image string (URL or base64) sent in the body.
const resolveImage = (req) => {
  if (req.file) {
    return `/uploads/categories/${req.file.filename}`;
  }
  return req.body.image || '';
};

// GET /api/instafeed
const getPosts = async (req, res) => {
  try {
    const data = await InstaFeedService.getPosts();
    res.json({ success: true, data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

// POST /api/instafeed
const addPost = async (req, res) => {
  try {
    const data = await InstaFeedService.createPost({
      link: req.body.link,
      image: resolveImage(req),
    });
    res.status(201).json({ success: true, message: 'Post added successfully', data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

// PUT /api/instafeed/:id
const updatePost = async (req, res) => {
  try {
    const hasNewImage = !!(req.file || (req.body.image && req.body.image.trim()));
    const data = await InstaFeedService.updatePost(req.params.id, {
      link: req.body.link,
      image: resolveImage(req),
      hasNewImage,
    });
    res.json({ success: true, message: 'Post updated successfully', data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

// DELETE /api/instafeed/:id
const deletePost = async (req, res) => {
  try {
    await InstaFeedService.deletePost(req.params.id);
    res.json({ success: true, message: 'Post deleted successfully' });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getPosts,
  addPost,
  updatePost,
  deletePost,
};
