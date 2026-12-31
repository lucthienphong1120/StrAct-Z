const db = require('../db/database');

// Consents the account still owes: terms + privacy always, a service only while it is connected
async function getMissingConsents(accountId) {
  const granted = await db.getActiveConsents(accountId);
  const missing = ['terms', 'privacy'].filter(type => !granted.includes(type));

  const strava = await db.getTokens(accountId);
  if (strava && strava.access_token && !granted.includes('strava')) missing.push('strava');

  const google = await db.getExternalTokens(accountId, 'google_fit');
  if (google && !granted.includes('google_fit')) missing.push('google_fit');

  return missing;
}

// Use after authenticateToken
async function requireConsent(req, res, next) {
  try {
    const missing = await getMissingConsents(req.user.id);
    if (missing.length === 0) return next();
    res.status(403).json({ error: 'Vui lòng đồng ý với điều khoản và chính sách bảo mật.', code: 'CONSENT_REQUIRED', missing });
  } catch (err) {
    next(err);
  }
}

// Use after requirePageAuth
async function requirePageConsent(req, res, next) {
  try {
    const missing = await getMissingConsents(req.user.id);
    if (missing.length === 0) return next();
    res.redirect('/consent.html');
  } catch (err) {
    next(err);
  }
}

// Before an OAuth redirect: the service needs its own consent first
function requireServiceConsent(type) {
  return async (req, res, next) => {
    try {
      const granted = await db.getActiveConsents(req.user.id);
      if (['terms', 'privacy', type].every(t => granted.includes(t))) return next();
      res.redirect(`/consent.html?for=${type}`);
    } catch (err) {
      next(err);
    }
  };
}

module.exports = { getMissingConsents, requireConsent, requirePageConsent, requireServiceConsent };
