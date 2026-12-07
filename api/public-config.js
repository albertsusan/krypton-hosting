const { getData, send } = require('../lib/store');
module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return send(res, 405, { error: 'Method not allowed' });
  try {
    const data = await getData();
    const s = data.settings || {};
    return send(res, 200, {
      settings: {
        brand: s.brand, tagline: s.tagline, panelUrl: s.panelUrl,
        discordUrl: s.discordUrl, announcement: s.announcement,
        homeTitle: s.homeTitle, homeDescription: s.homeDescription, currency: s.currency
      },
      collections: data.collections || {}, services: data.services || {}
    });
  } catch (error) {
    return send(res, error.statusCode || 500, { error: error.message || 'Unable to load website data' });
  }
};
