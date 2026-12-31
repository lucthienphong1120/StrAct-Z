/**
 * Consent and account deletion tests. Runs a copy of the app in a temp folder with fake data;
 * never touches ./data and makes no real Strava/Google call.
 *
 * Conditions checked:
 * 1. No account is created unless both consents are exactly `true`.
 * 2. Every consent keeps who, what, which version and when; an old version does not count.
 * 3. An account that owes a consent cannot use the page or the API, but can still agree, disconnect or delete itself.
 * 4. Strava / Google OAuth never starts without that service's own consent.
 * 5. Deleting an account needs the password, removes all its rows and files, and touches no other account.
 *
 * Usage: node scripts/test_consent.js
 */
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.join(__dirname, '..');
const PORT = 38471;
const BASE = `http://127.0.0.1:${PORT}`;
const PASSWORD = 'matkhau-thu-1';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'stractz-consent-'));
for (const item of ['server.js', 'package.json', 'src', 'public']) {
  fs.cpSync(path.join(ROOT, item), path.join(dir, item), { recursive: true });
}
fs.symlinkSync(path.join(ROOT, 'node_modules'), path.join(dir, 'node_modules'), 'junction');

// Blocks every outgoing call so tokens in the fixture never leave the machine
fs.writeFileSync(path.join(dir, 'no-network.js'), `
const https = require('https');
https.request = () => { throw new Error('network blocked in test'); };
globalThis.fetch = async () => { throw new Error('network blocked in test'); };
`);

const server = spawn(process.execPath, ['-r', './no-network.js', 'server.js'], {
  cwd: dir,
  env: { PATH: process.env.PATH, PORT: String(PORT), HOST: '127.0.0.1', APP_SECRET: 'test-secret-only-0123456789abcdef0123456789', STRAVA_CLIENT_ID: '1', STRAVA_CLIENT_SECRET: 'x', GOOGLE_CLIENT_ID: '1', GOOGLE_CLIENT_SECRET: 'x', TRUST_PROXY: 'loopback' },
});
let log = '';
server.stdout.on('data', d => { log += d; });
server.stderr.on('data', d => { log += d; });

let ip = 0;
async function call(method, url, { body, cookie } = {}) {
  const res = await fetch(BASE + url, {
    method,
    redirect: 'manual',
    // A new client IP per call keeps the rate limiters out of the way
    headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': `10.0.${ip >> 8}.${ip++ & 255}`, ...(cookie && { Cookie: cookie }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let json = {};
  try { json = JSON.parse(text); } catch { /* HTML */ }
  return { status: res.status, json, location: res.headers.get('location'), cookie: res.headers.get('set-cookie')?.split(';')[0] };
}
const register = (username, extra) => call('POST', '/auth/system/register', { body: { username, password: PASSWORD, ...extra } });
const login = async username => (await call('POST', '/auth/system/login', { body: { username, password: PASSWORD } })).cookie;

async function main() {
  for (let i = 0; ; i++) {
    try { await fetch(BASE + '/health'); break; } catch (err) { if (i > 50) throw err; await new Promise(r => setTimeout(r, 200)); }
  }
  const sqlite3 = require('sqlite3');
  const { open } = require('sqlite');
  const db = await open({ filename: path.join(dir, 'data', 'database.sqlite'), driver: sqlite3.Database });

  // 1
  const bad = [undefined, false, 'true', 1, null, 'on'];
  for (const v of bad) {
    for (const extra of [{ acceptTerms: v, acceptPrivacy: true }, { acceptTerms: true, acceptPrivacy: v }]) {
      const r = await register('nguoi_a', extra);
      assert.strictEqual(r.status, 400, `register must refuse ${JSON.stringify(extra)}`);
      assert.strictEqual(r.json.code, 'CONSENT_REQUIRED');
    }
  }
  assert.strictEqual((await db.get('SELECT COUNT(*) c FROM accounts')).c, 0);

  // 2
  const yes = { acceptTerms: true, acceptPrivacy: true };
  assert.strictEqual((await register('nguoi_a', yes)).status, 200);
  assert.strictEqual((await register('nguoi_b', yes)).status, 200);
  const a = (await db.get("SELECT id FROM accounts WHERE username = 'nguoi_a'")).id;
  const b = (await db.get("SELECT id FROM accounts WHERE username = 'nguoi_b'")).id;
  const rows = await db.all('SELECT * FROM consents WHERE account_id = ? ORDER BY type', [a]);
  assert.deepStrictEqual(rows.map(r => r.type), ['privacy', 'terms']);
  assert(rows.every(r => r.version && !Number.isNaN(Date.parse(r.granted_at)) && r.withdrawn_at === null));
  let cookie = await login('nguoi_a');
  assert.strictEqual((await call('GET', '/', { cookie })).status, 200);
  assert.strictEqual((await call('GET', '/api/config', { cookie })).status, 200);
  assert.strictEqual((await call('POST', '/api/consent', { cookie, body: { types: ['khac'] } })).status, 400);
  assert.strictEqual((await call('POST', '/api/consent', { cookie, body: { types: ['constructor'] } })).status, 400);

  // 3: outdated version, same as an account made before consents existed
  await db.run("UPDATE consents SET version = '0.9' WHERE account_id = ? AND type = 'privacy'", [a]);
  assert.strictEqual((await call('GET', '/', { cookie })).location, '/consent.html');
  const gated = await call('GET', '/api/config', { cookie });
  assert.deepStrictEqual([gated.status, gated.json.code, gated.json.missing], [403, 'CONSENT_REQUIRED', ['privacy']]);
  assert.strictEqual((await call('POST', '/api/consent', { cookie, body: { types: ['privacy'] } })).status, 200);
  assert.strictEqual((await call('GET', '/', { cookie })).status, 200);

  // 4
  assert.strictEqual((await call('GET', '/auth/connect', { cookie })).location, '/consent.html?for=strava');
  assert.strictEqual((await call('GET', '/api/auth/google', { cookie })).location, '/consent.html?for=google_fit');
  await call('POST', '/api/consent', { cookie, body: { types: ['strava', 'google_fit', 'location'] } });
  assert((await call('GET', '/auth/connect', { cookie })).location.startsWith('https://www.strava.com/'));
  assert((await call('GET', '/api/auth/google', { cookie })).location.startsWith('https://accounts.google.com/'));

  // Withdrawing: disconnect ends the service consent, and a connected service without consent blocks
  await db.run("INSERT INTO users (account_id, access_token, refresh_token, expires_at) VALUES (?, 'x', 'x', 9999999999)", [a]);
  await db.run("INSERT INTO external_tokens (account_id, provider, access_token, expires_at) VALUES (?, 'google_fit', 'x', 9999999999)", [a]);
  assert.strictEqual((await call('GET', '/', { cookie })).status, 200);
  await db.run("UPDATE consents SET withdrawn_at = '2026-01-01' WHERE account_id = ? AND type IN ('strava', 'google_fit')", [a]);
  assert.deepStrictEqual((await call('GET', '/api/consent', { cookie })).json.missing, ['strava', 'google_fit']);
  assert.strictEqual((await call('GET', '/api/config', { cookie })).status, 403);
  assert.strictEqual((await call('POST', '/auth/disconnect', { cookie })).status, 200);
  assert.strictEqual((await call('DELETE', '/api/auth/google', { cookie })).status, 200);
  assert.strictEqual((await call('GET', '/', { cookie })).status, 200);
  assert.strictEqual((await call('DELETE', '/api/consent/location', { cookie })).status, 200);
  assert.deepStrictEqual((await call('GET', '/api/consent', { cookie })).json.granted.sort(), ['privacy', 'terms']);
  await call('POST', '/api/consent', { cookie, body: { types: ['strava', 'google_fit'] } });
  await call('POST', '/auth/disconnect', { cookie });
  await call('DELETE', '/api/auth/google', { cookie });
  assert.deepStrictEqual((await call('GET', '/api/consent', { cookie })).json.granted.sort(), ['privacy', 'terms']);

  // 5
  const activityDir = path.join(dir, 'data', 'activity');
  fs.mkdirSync(activityDir, { recursive: true });
  for (const [id, file] of [[a, 'a.fit'], [b, 'b.fit']]) {
    fs.writeFileSync(path.join(activityDir, file), 'x');
    await db.run('INSERT INTO activities (account_id, activity_name, fit_file) VALUES (?, ?, ?)', [id, 'thu', file]);
    await db.run("INSERT INTO api_tokens (account_id, token_hash, token_encrypted, token_preview, name, created_at) VALUES (?, ?, 'x', 'x', 'x', 'x')", [id, 'h' + id]);
    await db.run("INSERT INTO security_logs (account_id, action, created_at) VALUES (?, 'x', 'x')", [id]);
    await db.run("INSERT INTO vip_code_usage (code, account_id) VALUES ('x', ?)", [id]);
    await db.run("INSERT INTO users (account_id, access_token, expires_at) VALUES (?, 'x', 9999999999)", [id]);
    await db.run("INSERT INTO external_tokens (account_id, provider, access_token, expires_at) VALUES (?, 'google_fit', 'x', 9999999999)", [id]);
  }
  const tables = (await db.all("SELECT m.name FROM sqlite_master m JOIN pragma_table_info(m.name) c ON c.name = 'account_id' WHERE m.type = 'table'")).map(t => t.name);
  assert(tables.length >= 8);
  const count = async id => {
    const out = {};
    for (const t of tables) out[t] = (await db.get(`SELECT COUNT(*) c FROM ${t} WHERE account_id = ?`, [id])).c;
    return out;
  };
  const before = await count(b);
  assert(Object.values(before).every(c => c > 0), 'fixture must fill every table: ' + JSON.stringify(before));

  for (const password of [undefined, '', 'sai', { $ne: 1 }]) {
    assert.strictEqual((await call('DELETE', '/api/account', { cookie, body: { password } })).status, 401);
  }
  assert.strictEqual((await call('DELETE', '/api/account', { body: { password: PASSWORD } })).status, 401);
  assert(await db.get('SELECT 1 FROM accounts WHERE id = ?', [a]));

  // Refusing the terms must not trap the user: delete works without current consent
  await db.run("UPDATE consents SET version = '0.9' WHERE account_id = ?", [a]);
  assert.strictEqual((await call('DELETE', '/api/account', { cookie, body: { password: PASSWORD } })).status, 200);
  assert(Object.values(await count(a)).every(c => c === 0), JSON.stringify(await count(a)));
  assert(!(await db.get('SELECT 1 FROM accounts WHERE id = ?', [a])));
  assert(!fs.existsSync(path.join(activityDir, 'a.fit')));
  assert.strictEqual((await call('GET', '/api/config', { cookie })).status, 401);
  assert.deepStrictEqual(await count(b), before);
  assert(fs.existsSync(path.join(activityDir, 'b.fit')));

  for (const page of ['/terms.html', '/privacy.html', '/consent.html']) {
    assert.strictEqual((await call('GET', page)).status, 200, page);
  }
  await db.close();
  console.log('Consent tests passed');
}

main()
  .catch(err => { console.error(err); console.error(log.slice(-3000)); process.exitCode = 1; })
  .finally(() => {
    server.once('exit', () => fs.rmSync(dir, { recursive: true, force: true }));
    server.kill('SIGKILL');
  });
