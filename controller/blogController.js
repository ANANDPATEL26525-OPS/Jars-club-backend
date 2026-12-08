const BlogService = require('../services/blogService');

// Resolve the image value from the request: an uploaded file becomes a stored
// path, otherwise accept an image URL sent in the body. Returns undefined when
// neither is present so an update keeps whatever image the blog already has.
const resolveImage = (req) => {
  if (req.file) {
    return `/uploads/blogs/${req.file.filename}`;
  }
  const image = req.body.image;
  return image && image.trim() ? image.trim() : undefined;
};

// GET /api/blogs
const getBlogs = async (req, res) => {
  try {
    const data = await BlogService.getBlogs();
    res.json({ success: true, data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

// POST /api/blogs
const addBlog = async (req, res) => {
  try {
    const data = await BlogService.createBlog({
      heading: req.body.heading,
      subheading: req.body.subheading,
      description: req.body.description,
      date: req.body.date,
      image: resolveImage(req),
      tag: req.body.tag,
    });
    res.status(201).json({ success: true, message: 'Blog post published successfully', data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

// PUT /api/blogs/:id
const updateBlog = async (req, res) => {
  try {
    const data = await BlogService.updateBlog(req.params.id, {
      heading: req.body.heading,
      subheading: req.body.subheading,
      description: req.body.description,
      date: req.body.date,
      image: resolveImage(req),
      tag: req.body.tag,
    });
    res.json({ success: true, message: 'Blog updated successfully', data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

// DELETE /api/blogs/:id
const deleteBlog = async (req, res) => {
  try {
    await BlogService.deleteBlog(req.params.id);
    res.json({ success: true, message: 'Blog deleted successfully' });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getBlogs,
  addBlog,
  updateBlog,
  deleteBlog,
};
