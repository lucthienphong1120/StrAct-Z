/**
 * Privacy Routes - consent records and account deletion.
 * Mounted before the consent gate: a user who refuses the terms must still be able to delete the account.
 */

const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');
const db = require('../db/database');
const scheduler = require('../services/scheduler');
const stravaApi = require('../services/strava-api');
const googleFit = require('../services/google-fit');
const { CONSENT_VERSIONS } = require('../config/legal');
const { getMissingConsents } = require('../middleware/consent');

const sensitiveLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { error: 'Too many attempts from this IP, please try again later.', code: 'API_SENSITIVE_LIMIT_EXCEEDED' },
  statusCode: 429,
  standardHeaders: true,
  legacyHeaders: false,
});

router.get('/consent', async (req, res) => {
  try {
    res.json({
      granted: await db.getActiveConsents(req.user.id),
      missing: await getMissingConsents(req.user.id),
    });
  } catch (err) {
    console.error('Consent read error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/consent', async (req, res) => {
  const types = req.body?.types;
  if (!Array.isArray(types) || types.length === 0 || !types.every(t => Object.hasOwn(CONSENT_VERSIONS, t))) {
    return res.status(400).json({ error: 'Invalid consent types' });
  }
  try {
    await db.recordConsents(req.user.id, [...new Set(types)]);
    res.json({ success: true, missing: await getMissingConsents(req.user.id) });
  } catch (err) {
    console.error('Consent save error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Strava and Google Fit consent is withdrawn by disconnecting; terms and privacy by deleting the account
router.delete('/consent/location', async (req, res) => {
  try {
    await db.withdrawConsent(req.user.id, 'location');
    res.json({ success: true });
  } catch (err) {
    console.error('Consent withdraw error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.delete('/auth/google', sensitiveLimiter, async (req, res) => {
  await googleFit.disconnect(req.user.id);
  await db.withdrawConsent(req.user.id, 'google_fit');
  res.json({ success: true });
});

router.delete('/account', sensitiveLimiter, async (req, res) => {
  const accountId = req.user.id;
  try {
    const account = await db.getUserByUsername(req.user.username);
    const password = req.body?.password;
    if (typeof password !== 'string' || !account || !(await bcrypt.compare(password, account.password_hash))) {
      return res.status(401).json({ error: 'Mật khẩu không đúng' });
    }
    // A running job would write an activity after its account is gone
    if (scheduler.isJobRunning(accountId)) {
      return res.status(409).json({ error: 'Đang tạo hoạt động theo lịch. Vui lòng thử lại sau vài phút.' });
    }

    scheduler.stopScheduler(accountId);
    // Both revoke the token at the provider and always remove the local copy
    await stravaApi.disconnect(accountId);
    await googleFit.disconnect(accountId);

    const fitFiles = await db.deleteAccount(accountId);
    for (const file of fitFiles) {
      try {
        fs.rmSync(path.join(__dirname, '..', '..', 'data', 'activity', path.basename(file)), { force: true });
      } catch (err) {
        console.error(`Could not delete FIT file ${file}:`, err.message);
      }
    }

    res.clearCookie('token');
    res.json({ success: true });
  } catch (err) {
    console.error('Account deletion error:', err);
    res.status(500).json({ error: 'Không xoá được tài khoản. Vui lòng thử lại.' });
  }
});

module.exports = router;
