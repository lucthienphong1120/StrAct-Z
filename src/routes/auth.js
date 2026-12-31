/**
 * Auth Routes - Strava OAuth2 authentication
 */

const express = require('express');
const router = express.Router();
const stravaApi = require('../services/strava-api');
const db = require('../db/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const { APP_SECRET: JWT_SECRET, passwordVersion } = require('../config/secret');
const { issueState, verifyState } = require('../utils/oauth-state');
const MIN_PASSWORD_LENGTH = 8;

// Check if system needs setup
router.get('/system/needs-setup', async (req, res) => {
  try {
    const count = await db.getAccountCount();
    res.json({ needsSetup: count === 0 });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Register a new account
router.post('/system/register', async (req, res) => {
  const { username, password, acceptTerms, acceptPrivacy } = req.body;
  if (!username || !password || username.length < 3 || password.length < MIN_PASSWORD_LENGTH) {
    return res.status(400).json({ error: `Username (min 3) and password (min ${MIN_PASSWORD_LENGTH}) required` });
  }

  // Strictly true: a missing or default value is not consent
  if (acceptTerms !== true || acceptPrivacy !== true) {
    return res.status(400).json({ error: 'Bạn cần đồng ý với điều khoản sử dụng và chính sách bảo mật.', code: 'CONSENT_REQUIRED' });
  }

  try {
    const existing = await db.getUserByUsername(username);
    if (existing) return res.status(409).json({ error: 'Username already taken' });

    const accountId = await db.createAccount(username, password);
    // If this fails the account exists without consent, and the consent page asks at first login
    await db.recordConsents(accountId, ['terms', 'privacy']);
    res.json({ success: true });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Failed to create account' });
  }
});

// System Login (JWT)
router.post('/system/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' });

  try {
    const user = await db.getUserByUsername(username);
    if (!user) return res.status(401).json({ error: 'Invalid username or password' });

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) return res.status(401).json({ error: 'Invalid username or password' });

    const token = jwt.sign({ id: user.id, username: user.username, role: user.role, pv: passwordVersion(user.password_hash) }, JWT_SECRET, { algorithm: 'HS256', expiresIn: '7d' });
    
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Lax',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.json({ success: true, user: { id: user.id, username: user.username, role: user.role } });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// System Logout
router.post('/system/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ success: true });
});

const { authenticateToken, requirePageAuth } = require('../middleware/auth');
const { requireServiceConsent } = require('../middleware/consent');

// Redirect to Strava OAuth
router.get('/connect', requirePageAuth, requireServiceConsent('strava'), (req, res) => {
  // Random state in an httpOnly cookie (CSRF): the callback must return the same value
  const authUrl = stravaApi.getAuthUrl(issueState(res, 'strava'));
  res.redirect(authUrl);
});

// OAuth callback
router.get('/callback', requirePageAuth, async (req, res) => {
  const { code, error } = req.query;
  const accountId = req.user.id; // From requirePageAuth

  // Always required: a callback without the state we issued could bind someone else's Strava account (CSRF)
  if (!verifyState(req, res, 'strava')) {
    console.warn(`OAuth state mismatch for account ${accountId}`);
    return res.redirect('/?error=' + encodeURIComponent('CSRF state mismatch'));
  }

  if (error) {
    return res.redirect('/?error=' + encodeURIComponent(error));
  }

  if (!code) {
    return res.redirect('/?error=no_code');
  }

  try {
    await stravaApi.exchangeCode(accountId, code);
    res.redirect('/?success=connected');
  } catch (err) {
    console.error('Auth callback error:', err);
    res.redirect('/?error=' + encodeURIComponent('Authentication failed'));
  }
});

// Disconnect
router.post('/disconnect', authenticateToken, async (req, res) => {
  try {
    await stravaApi.disconnect(req.user.id);
    await db.withdrawConsent(req.user.id, 'strava');
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get auth status
router.get('/status', authenticateToken, async (req, res) => {
  try {
    const tokens = await db.getTokens(req.user.id);
    if (tokens && tokens.access_token) {
      res.json({
        authenticated: true,
        athlete: {
          id: tokens.athlete_id,
          name: tokens.athlete_name,
          avatar: tokens.athlete_avatar,
        }
      });
    } else {
      res.json({ authenticated: false });
    }
  } catch (err) {
    res.json({ authenticated: false, error: err.message });
  }
});

module.exports = router;
