'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const http = require('node:http');
const { fixture } = require('./helpers/http-app');
const network = require('../server/network');
const spatial = require('../public/spatial');

async function startScene(request, cookie, { profileId } = {}) {
  const step = profileId
    ? { durationMs: 5000, profileId }
    : { durationMs: 5000, lighting: { color: '#ff0000', effect: 'static' } };
  const saved = await request('/api/experiences/scenes', {
    method: 'POST',
    cookie,
    body: { name: 'Active scene', steps: [step], repeat: 1 }
  });
  assert.equal(saved.status, 200, saved.text);
  const id = saved.json().id;
  const played = await request('/api/experiences/play', {
    method: 'POST',
    cookie,
    body: { id }
  });
  assert.equal(played.status, 200, played.text);
  return id;
}

test('rejected LAN admin POSTs do not cancel an active experience', async t => {
  const adapter = network.adapters()[0];
  if (!adapter) return t.skip('No private LAN interface available');
  const { app, request, cookie, localPort } = await fixture(t, { getInterfaces: () => [adapter] });
  const lanHost = `http://${adapter.address}:${localPort}`;
  const sceneId = await startScene(request, cookie);
  const id = 'a'.repeat(24);

  const calls = [
    ['/api/backups/restore', { token: 'x' }],
    ['/api/studio', { enabled: false }],
    [`/api/devices/${id}/identify`, { stop: true }],
    [`/api/devices/${id}/resize`, { zone: 0, count: 8 }],
    ['/api/devices/reconnect/apply', { token: 'x' }]
  ];

  for (const [route, body] of calls) {
    const res = await request(route, { method: 'POST', host: lanHost, body });
    assert.equal(res.status, 403, `${route} should return 403 on LAN`);
    assert.equal(app.experiences.active?.scene.id, sceneId, `${route} must not cancel active experience on 403`);
  }
});

test('read-only reconnect review does not cancel an active experience', async t => {
  const from = '1'.repeat(24);
  const to = '2'.repeat(24);
  const target = {
    id: to,
    name: 'Online target',
    ledCount: 8,
    status: 'online',
    spatialCapable: true,
    effects: ['static', 'wave'],
    modes: []
  };
  const { app, request, cookie } = await fixture(t);
  app.hardware.snapshot = () => ({ connected: true, devices: [target] });
  app.store.device(from, { color: '#ff0066' }, [from]);

  const sceneId = await startScene(request, cookie);

  const reviewOk = await request('/api/devices/reconnect/review', {
    method: 'POST',
    cookie,
    body: { from, to }
  });
  assert.equal(reviewOk.status, 200, reviewOk.text);
  assert.equal(app.experiences.active?.scene.id, sceneId, 'valid reconnect review must not cancel active experience');

  const reviewBad = await request('/api/devices/reconnect/review', {
    method: 'POST',
    cookie,
    body: { from: 'bad', to }
  });
  assert.equal(reviewBad.status, 400, reviewBad.text);
  assert.equal(app.experiences.active?.scene.id, sceneId, 'invalid reconnect review must not cancel active experience');
});

test('rejected or malformed POSTs do not cancel an active experience', async t => {
  const knownId = 'a'.repeat(24);
  const unknownId = 'b'.repeat(24);
  const hardware = new EventEmitter();
  Object.assign(hardware, {
    connected: true,
    snapshot: () => ({
      connected: true,
      devices: [{ id: knownId, name: 'Known', ledCount: 8, status: 'online', effects: ['static'], modes: [] }]
    }),
    changed() {},
    stop() {},
    cancelIdentification() {}
  });
  const { app, request, cookie } = await fixture(t, { hardware });
  const sceneId = await startScene(request, cookie);

  const cases = [
    ['/api/control', { power: 'not-bool' }, {}, 400],
    ['/api/control', '{"power":false}', { 'Content-Type': 'text/plain' }, 415],
    [`/api/devices/${unknownId}`, { color: '#00ff00' }, {}, 404],
    [`/api/devices/${knownId}`, { brightness: -1 }, {}, 400],
    ['/api/presets/naoexiste', {}, {}, 400],
    ['/api/studio', { unknown: true }, {}, 400],
    ['/api/studio', { layout: [], baseLayoutRevision: 999 }, {}, 409],
    ['/api/studio/play', { unknown: true }, {}, 400],
    ['/api/profiles/00000000-0000-0000-0000-000000000000', {}, {}, 400],
    ['/api/backups/restore', { token: 'invalid' }, {}, 400]
  ];

  for (const [route, body, headers, expectedStatus] of cases) {
    const res = await request(route, { method: 'POST', cookie, body, headers });
    assert.equal(res.status, expectedStatus, `${route} expected ${expectedStatus}, got ${res.status}: ${res.text}`);
    assert.equal(app.experiences.active?.scene.id, sceneId, `${route} (${expectedStatus}) must not cancel active experience`);
  }
});

test('studio geometry edit while spatial scene is active preserves saved studio config and valid manual actions cancel cleanly', async t => {
  const from = '1'.repeat(24);
  const to = '2'.repeat(24);
  let online = [
    {
      id: to,
      name: 'Device',
      ledCount: 8,
      status: 'online',
      spatialCapable: true,
      effects: ['static', 'wave'],
      modes: []
    }
  ];
  const hardware = new EventEmitter();
  Object.assign(hardware, {
    connected: true,
    snapshot: () => ({ connected: true, devices: online }),
    changed() {},
    stop() {},
    identify() {},
    cancelIdentification() {},
    transition() {},
    async tick() {}
  });
  const { app, request, cookie, origin } = await fixture(t, { hardware });
  const effectIds = [...app.studio.effects.keys()];
  const baseEffectId = effectIds[0];
  const sceneEffectId = effectIds[1];

  // Saved studio config is disabled with builtin0.
  const initStudio = await request('/api/studio', {
    method: 'POST',
    cookie,
    body: { enabled: false, activeId: baseEffectId, layout: [] }
  });
  assert.equal(initStudio.status, 200, initStudio.text);

  // Spatial profile uses enabled: true with builtin1.
  const spatialProfile = app.store.profile('Scene spatial', undefined, {
    enabled: true,
    activeId: sceneEffectId,
    values: {},
    excluded: []
  });

  // 1. Geometry-only edit during active spatial scene must cancel scene without leaking scene override into store.data.studio.
  await startScene(request, cookie, { profileId: spatialProfile.id });
  assert.equal(app.studio.config.enabled, true);
  assert.equal(app.studio.config.activeId, sceneEffectId);

  const layout = spatial.defaults(online);
  const geoEdit = await request('/api/studio', {
    method: 'POST',
    cookie,
    body: { layout }
  });
  assert.equal(geoEdit.status, 200, geoEdit.text);
  assert.equal(app.experiences.active, null, 'valid studio geometry edit should cancel active experience');
  assert.equal(app.store.data.studio.enabled, false, 'saved studio enabled flag must not leak scene override');
  assert.equal(app.store.data.studio.activeId, baseEffectId, 'saved studio activeId must not leak scene override');
  assert.equal(app.store.data.studio.layout.length, 1);

  // 2. Cancelling an active experience via POST /api/control emits only ONE SSE broadcast (no stale pre-mutation frame).
  await startScene(request, cookie);
  const sseChunks = [];
  const sseReq = http.get(origin + '/api/events', { agent: false, headers: { Cookie: cookie } });
  t.after(() => sseReq.destroy());
  await new Promise((resolve, reject) => {
    sseReq.once('error', reject);
    sseReq.once('response', res => {
      res.setEncoding('utf8');
      res.once('data', () => resolve());
      res.on('data', chunk => sseChunks.push(chunk));
    });
  });
  sseChunks.length = 0;

  const ctrl = await request('/api/control', { method: 'POST', cookie, body: { color: '#00aa55' } });
  assert.equal(ctrl.status, 200, ctrl.text);
  assert.equal(app.experiences.active, null);
  await new Promise(resolve => setTimeout(resolve, 50));
  const dataFrames = sseChunks.join('').split('\n\n').filter(chunk => chunk.startsWith('data: '));
  assert.equal(dataFrames.length, 1, `expected exactly 1 SSE broadcast frame, got ${dataFrames.length}`);
  const payload = JSON.parse(dataFrames[0].slice(6));
  assert.equal(payload.master.color, '#00aa55');

  // 3. Valid manual routes cancel active experiences.
  const presetId = (await request('/api/state', { cookie })).json().presets[0].id;
  const manualProfile = app.store.profile('Manual profile', { palette: ['#123456'], effect: 'static' });

  const manualActions = [
    ['device patch', () => request(`/api/devices/${to}`, { method: 'POST', cookie, body: { brightness: 50 } })],
    ['preset', () => request(`/api/presets/${presetId}`, { method: 'POST', cookie, body: {} })],
    ['studio play', () => request('/api/studio/play', { method: 'POST', cookie, body: { enabled: false } })],
    ['profile apply', () => request(`/api/profiles/${manualProfile.id}`, { method: 'POST', cookie, body: {} })],
    ['identify', () => request(`/api/devices/${to}/identify`, { method: 'POST', cookie, body: { stop: true } })]
  ];
  for (const [label, run] of manualActions) {
    await startScene(request, cookie);
    const res = await run();
    assert.equal(res.status, 200, `${label} failed: ${res.text}`);
    assert.equal(app.experiences.active, null, `${label} must cancel active experience`);
  }

  // reconnect/apply
  app.store.device(from, { color: '#ff0066' }, [from]);
  await startScene(request, cookie);
  const rev = await request('/api/devices/reconnect/review', { method: 'POST', cookie, body: { from, to } });
  assert.equal(rev.status, 409); // `to` already has brightness: 50 from above; use a fresh target `to2`
  const to2 = '3'.repeat(24);
  online = [...online, { id: to2, name: 'Device 2', ledCount: 8, status: 'online', spatialCapable: true, effects: ['static', 'wave'], modes: [] }];
  const rev2 = await request('/api/devices/reconnect/review', { method: 'POST', cookie, body: { from, to: to2 } });
  assert.equal(rev2.status, 200, rev2.text);
  assert.ok(app.experiences.active, 'review must keep active experience');
  const applied = await request('/api/devices/reconnect/apply', { method: 'POST', cookie, body: { token: rev2.json().token } });
  assert.equal(applied.status, 200, applied.text);
  assert.equal(app.experiences.active, null, 'reconnect/apply must cancel active experience');

  // backups/restore
  const backup = await request('/api/backups', { cookie });
  assert.equal(backup.status, 200, backup.text);
  await startScene(request, cookie);
  const bReview = await request('/api/backups/review', { method: 'POST', cookie, body: backup.json() });
  assert.equal(bReview.status, 200, bReview.text);
  assert.ok(app.experiences.active, 'backup review must keep active experience');
  const bRestore = await request('/api/backups/restore', { method: 'POST', cookie, body: { token: bReview.json().token } });
  assert.equal(bRestore.status, 200, bRestore.text);
  assert.equal(app.experiences.active, null, 'backup restore must cancel active experience');
});
