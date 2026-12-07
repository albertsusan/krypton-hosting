const { getData, saveData, isAdmin, send, getBody, mergeCollections } = require('../../lib/store');
module.exports = async function handler(req, res) {
  try {
    if (!(await isAdmin(req))) return send(res, 401, { error: 'Unauthorized' });
    if (req.method === 'GET') return send(res, 200, await getData());
    if (req.method === 'PUT') {
      const body = getBody(req), data = await getData();
      if (body.settings && typeof body.settings === 'object') {
        for (const [key, value] of Object.entries(body.settings)) {
          if (!(key in data.settings)) continue;
          if (['panelUrl', 'discordUrl'].includes(key) && !(typeof value === 'string' && /^https:\/\//i.test(value))) throw new Error('Links must use HTTPS.');
          data.settings[key] = String(value ?? '').slice(0, 1000);
        }
      }
      if (body.collections) mergeCollections(data.collections, body.collections);
      if (body.services) mergeCollections(data.services, body.services);
      return send(res, 200, await saveData(data));
    }
    return send(res, 405, { error: 'Method not allowed' });
  } catch (error) { return send(res, error.statusCode || 400, { error: error.message || 'Could not process admin request' }); }
};
