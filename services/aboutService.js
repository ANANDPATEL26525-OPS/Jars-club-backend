const AboutModel = require('../model/aboutModel');
const httpError = require('../utils/httpError');

const getAbout = async () => {
  const data = await AboutModel.getAbout();
  if (!data) {
    throw httpError(404, 'About page content not found');
  }
  return data;
};

// Parse an array field that may arrive as a JSON string (multipart form)
// or already as an array (JSON body).
const parseArray = (value, fallback) => {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string' && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : fallback;
    } catch {
      return fallback;
    }
  }
  return fallback;
};

const updateAbout = async (body, images) => {
  const existing = await AboutModel.getAbout();
  if (!existing) {
    throw httpError(404, 'About page content not found');
  }

  const pick = (key, fallbackKey = key) =>
    body[key] !== undefined && body[key] !== null ? body[key] : existing[fallbackKey];

  const fields = {
    experienceYears: pick('experienceYears', 'experience_years'),
    experienceHeading: pick('experienceHeading', 'experience_heading'),
    experiencePara1: pick('experiencePara1', 'experience_para1'),
    experiencePara2: pick('experiencePara2', 'experience_para2'),
    experienceHighlight: pick('experienceHighlight', 'experience_highlight'),
    statsParagraph: pick('statsParagraph', 'stats_paragraph'),
    commitmentLabel: pick('commitmentLabel', 'commitment_label'),
    commitmentQuote: pick('commitmentQuote', 'commitment_quote'),
    commitmentButtonText: pick('commitmentButtonText', 'commitment_button_text'),
    commitmentButtonLink: pick('commitmentButtonLink', 'commitment_button_link'),
    sectionDescription: pick('sectionDescription', 'section_description'),
    stats: parseArray(body.stats, existing.stats),
    visionItems: parseArray(body.visionItems, existing.visionItems),
    missionItems: parseArray(body.missionItems, existing.missionItems),
    // Images: newly uploaded file > explicit URL string in body > existing value
    experienceImageMain:
      images.experienceImageMain || body.experienceImageMain || existing.experience_image_main,
    experienceImageSecondary:
      images.experienceImageSecondary || body.experienceImageSecondary || existing.experience_image_secondary,
    bannerImage: images.bannerImage || body.bannerImage || existing.banner_image,
  };

  return AboutModel.updateAbout(fields);
};

module.exports = {
  getAbout,
  updateAbout,
};
