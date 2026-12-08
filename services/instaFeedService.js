const InstaFeedModel = require('../model/instaFeedModel');
const httpError = require('../utils/httpError');

// Business logic for the Instagram feed (max 6 posts, valid IG links only).

const MAX_POSTS = 6;
const INSTAGRAM_REGEX = /^https?:\/\/(www\.)?instagram\.com\/.+/i;

const getPosts = () => InstaFeedModel.getAllPosts();

const createPost = async ({ link, image }) => {
  if (!link || !link.trim()) {
    throw httpError(400, 'Instagram link is required');
  }
  if (!INSTAGRAM_REGEX.test(link.trim())) {
    throw httpError(400, 'Please enter a valid Instagram link');
  }
  const count = await InstaFeedModel.countPosts();
  if (count >= MAX_POSTS) {
    throw httpError(400, `Maximum of ${MAX_POSTS} Instagram posts can be added`);
  }
  return InstaFeedModel.createPost(link.trim(), image || '');
};

const updatePost = async (id, { link, image, hasNewImage }) => {
  const existing = await InstaFeedModel.getPostById(id);
  if (!existing) {
    throw httpError(404, 'Post not found');
  }
  const newLink = link?.trim() || existing.link;
  if (!INSTAGRAM_REGEX.test(newLink)) {
    throw httpError(400, 'Please enter a valid Instagram link');
  }
  const newImage = hasNewImage ? image : existing.image;
  return InstaFeedModel.updatePost(id, newLink, newImage);
};

const deletePost = async (id) => {
  const deleted = await InstaFeedModel.deletePost(id);
  if (!deleted) {
    throw httpError(404, 'Post not found');
  }
};

module.exports = {
  getPosts,
  createPost,
  updatePost,
  deletePost,
};
