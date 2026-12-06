/**
 * OAuth `state` (CSRF protection) for Strava and Google Fit.
 * A random value is stored in an httpOnly cookie before redirecting to the provider,
 * and the callback must return the exact same value.
 */
const crypto = require('crypto');

const MAX_AGE_MS = 10 * 60 * 1000;

function cookieName(provider) {
  return `oauth_state_${provider}`;
}

function issueState(res, provider) {
  const state = crypto.randomBytes(24).toString('hex');
  res.cookie(cookieName(provider), state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'Lax', // sent on the top-level GET redirect back from the provider
    maxAge: MAX_AGE_MS,
  });
  return state;
}

function verifyState(req, res, provider) {
  const expected = req.cookies && req.cookies[cookieName(provider)];
  const got = req.query && req.query.state;
  res.clearCookie(cookieName(provider));
  if (typeof expected !== 'string' || typeof got !== 'string' || expected.length !== got.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(got));
}

module.exports = { issueState, verifyState };
