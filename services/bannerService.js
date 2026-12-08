const BannerModel = require('../model/bannerModel');
const httpError = require('../utils/httpError');

// Business logic for banners (max 2 allowed).

const MAX_BANNERS = 2;

const getBanners = () => BannerModel.getAllBanners();

const createBanner = async ({ name, image }) => {
  if (!image || !image.trim()) {
    throw httpError(400, 'Banner image is required');
  }
  const count = await BannerModel.countBanners();
  if (count >= MAX_BANNERS) {
    throw httpError(400, `Maximum of ${MAX_BANNERS} banners can be added`);
  }
  return BannerModel.createBanner(name || '', image);
};

const updateBanner = async (id, { name, image, hasNewImage }) => {
  const existing = await BannerModel.getBannerById(id);
  if (!existing) {
    throw httpError(404, 'Banner not found');
  }
  const newName = name?.trim() || existing.name;
  const newImage = hasNewImage ? image : existing.image;
  return BannerModel.updateBanner(id, newName, newImage);
};

const deleteBanner = async (id) => {
  const deleted = await BannerModel.deleteBanner(id);
  if (!deleted) {
    throw httpError(404, 'Banner not found');
  }
};

module.exports = {
  getBanners,
  createBanner,
  updateBanner,
  deleteBanner,
};
