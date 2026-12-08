const BlogModel = require('../model/blogModel');
const httpError = require('../utils/httpError');

const getBlogs = () => BlogModel.getAllBlogs();

const createBlog = async ({ heading, subheading, description, date, image, tag }) => {
  if (!heading || !heading.trim()) {
    throw httpError(400, 'Heading is required');
  }
  if (!description || !description.trim()) {
    throw httpError(400, 'Description is required');
  }
  if (!date) {
    throw httpError(400, 'Date is required');
  }
  return BlogModel.createBlog(
    heading.trim(),
    subheading?.trim() || null,
    description.trim(),
    date,
    image || null,
    tag?.trim() || null
  );
};

const updateBlog = async (id, { heading, subheading, description, date, image, tag }) => {
  const existing = await BlogModel.getBlogById(id);
  if (!existing) {
    throw httpError(404, 'Blog not found');
  }
  const newHeading = heading?.trim() || existing.heading;
  const newSubheading = subheading !== undefined ? subheading?.trim() || null : existing.subheading;
  const newDescription = description?.trim() || existing.description;
  const newDate = date || existing.date;
  const newImage = image !== undefined ? image || null : existing.image;
  const newTag = tag !== undefined ? tag?.trim() || null : existing.tag;

  return BlogModel.updateBlog(id, newHeading, newSubheading, newDescription, newDate, newImage, newTag);
};

const deleteBlog = async (id) => {
  const deleted = await BlogModel.deleteBlog(id);
  if (!deleted) {
    throw httpError(404, 'Blog not found');
  }
};

module.exports = {
  getBlogs,
  createBlog,
  updateBlog,
  deleteBlog,
};
