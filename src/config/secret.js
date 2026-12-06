/**
 * App secret (JWT signing + token encryption key).
 * No hard-coded fallback: a missing secret would let anyone forge JWTs and decrypt stored tokens.
 */
const crypto = require('crypto');

const LEGACY_DEFAULT = 'strava_auto_act_default_secret_32';
const APP_SECRET = process.env.APP_SECRET;

if (!APP_SECRET || APP_SECRET === LEGACY_DEFAULT) {
  throw new Error('APP_SECRET is missing or still the old hard-coded default. Set a random value in .env (e.g. `openssl rand -hex 32`).');
}

/**
 * Short fingerprint of the password hash, embedded in the JWT (`pv` claim).
 * Changing the password changes the fingerprint, which invalidates every token issued before.
 */
function passwordVersion(passwordHash) {
  return crypto.createHmac('sha256', APP_SECRET).update(String(passwordHash || '')).digest('hex').slice(0, 16);
}

module.exports = { APP_SECRET, passwordVersion };
