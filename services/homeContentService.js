const HomeContentModel = require('../model/homeContentModel');
const httpError = require('../utils/httpError');

const getHomeContent = async () => {
  const data = await HomeContentModel.getHomeContent();
  if (!data) {
    throw httpError(404, 'Home page content not found');
  }
  return data;
};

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

const updateHomeContent = async (body) => {
  const existing = await HomeContentModel.getHomeContent();
  if (!existing) {
    throw httpError(404, 'Home page content not found');
  }

  const pick = (key, fallbackKey = key) =>
    body[key] !== undefined && body[key] !== null ? body[key] : existing[fallbackKey];

  const fields = {
    missionLabel: pick('missionLabel', 'mission_label'),
    missionQuote: pick('missionQuote', 'mission_quote'),
    missionButtonText: pick('missionButtonText', 'mission_button_text'),
    missionButtonLink: pick('missionButtonLink', 'mission_button_link'),
    marqueeItems: parseArray(body.marqueeItems, existing.marqueeItems),
  };

  return HomeContentModel.updateHomeContent(fields);
};

module.exports = {
  getHomeContent,
  updateHomeContent,
};
