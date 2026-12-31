/**
 * Legal documents and consent types.
 * Bump a version when the text of public/terms.html or public/privacy.html changes in a way
 * users must agree to again: everyone is then asked at the next page load.
 */
const TERMS_VERSION = '1.0';
const PRIVACY_VERSION = '1.0';

// Consent type -> version of the document that describes it
const CONSENT_VERSIONS = {
  terms: TERMS_VERSION,
  privacy: PRIVACY_VERSION,
  strava: PRIVACY_VERSION,
  google_fit: PRIVACY_VERSION,
  location: PRIVACY_VERSION,
};

// Days to keep security rows that hold an IP address or failed attempts (stated in privacy.html)
const SECURITY_LOG_DAYS = 90;

module.exports = { TERMS_VERSION, PRIVACY_VERSION, CONSENT_VERSIONS, SECURITY_LOG_DAYS };
