'use strict';
const QRCode = require('qrcode');
const { about } = require('../about');
const { MAX: BACKUP_MAX } = require('../backup');
const { diagnostics } = require('../diagnostics');

async function handleSystemRoutes(ctx) {
  const {
    req, res, route, admin, readBody, json, broadcast, pruneClients,
    security, cooling, resources, conflicts, backups, experiences,
    store, hardware, studio, alexa, networkSettings, getInterfaces,
    lport, configuredPorts, directory
  } = ctx;

  if (route === '/api/access' && req.method === 'GET') {
    admin();
    json(res, 200, security.access.snapshot());
    return true;
  }
  if (route === '/api/access' && req.method === 'POST') {
    admin();
    const result = security.access.configure(await readBody(req));
    pruneClients();
    json(res, 200, result);
    return true;
  }
  if (route === '/api/cooling' && req.method === 'GET') {
    admin();
    json(res, 200, cooling.snapshot());
    return true;
  }
  if (route === '/api/cooling' && req.method === 'POST') {
    admin();
    const value = await cooling.configure(await readBody(req, 32768));
    resources.cache = null;
    json(res, 200, value);
    return true;
  }
  if (route === '/api/cooling/monitor' && req.method === 'POST') {
    admin();
    const body = await readBody(req), keys = Object.keys(body);
    if (keys.length && !(keys.length === 1 && body.enabled === false)) throw Error('Comando de monitoramento inválido.');
    const value = keys.length ? await cooling.unmonitor() : await cooling.monitor();
    resources.cache = null;
    json(res, 200, value);
    return true;
  }
  if (route === '/api/about' && req.method === 'GET') {
    json(res, 200, about());
    return true;
  }
  if (route === '/api/resources' && req.method === 'GET') {
    admin();
    json(res, 200, await resources.sample());
    return true;
  }
  if (route === '/api/diagnostics' && req.method === 'GET') {
    admin();
    json(res, 200, diagnostics(hardware, studio, store, resources));
    return true;
  }
  if (route === '/api/conflicts' && req.method === 'GET') {
    admin();
    json(res, 200, await conflicts.sample());
    return true;
  }
  if (route === '/api/backups' && req.method === 'GET') {
    admin();
    json(res, 200, backups.export());
    return true;
  }
  if (route === '/api/backups/review' && req.method === 'POST') {
    admin();
    json(res, 200, await backups.review(await readBody(req, BACKUP_MAX)));
    return true;
  }
  if (route === '/api/backups/restore' && req.method === 'POST') {
    admin();
    const body = await readBody(req);
    if (Object.keys(body).length !== 1 || !Object.hasOwn(body, 'token')) throw Error('Comando de restauração inválido.');
    const result = backups.apply(body.token);
    experiences.reload();
    if (store.data.alexaEnabled) alexa.start(); else alexa.stop();
    broadcast();
    json(res, 200, result);
    return true;
  }
  if (route === '/api/network' && req.method === 'GET') {
    admin();
    const lan = networkSettings.resolve(lport);
    json(res, 200, {
      urls: lan.addresses.map(a => ({ name: a.name, address: a.address, url: `http://${a.address}:${lport}` })),
      selectedAddress: lan.selectedAddress,
      lanUrl: lan.lanUrl,
      ports: { panel: lport, sdk: configuredPorts.sdk, alexa: alexa.port, discovery: 1900 },
      alexa: alexa.snapshot(),
      dataDirectory: directory,
      uptime: Math.floor(process.uptime()),
      memoryMB: Math.round(process.memoryUsage().rss / 1048576)
    });
    return true;
  }
  if (route === '/api/network' && req.method === 'POST') {
    admin();
    const body = await readBody(req);
    if (Object.keys(body).some(k => k !== 'address')) throw new Error('Configuração inválida.');
    networkSettings.set(body.address ?? '');
    const lan = networkSettings.resolve(lport);
    json(res, 200, { selectedAddress: lan.selectedAddress, lanUrl: lan.lanUrl });
    return true;
  }
  if (route === '/api/link' && req.method === 'POST') {
    admin();
    const body = await readBody(req);
    const addresses = getInterfaces();
    if (typeof body.address === 'string' && addresses.some(a => a.address === body.address)) networkSettings.set(body.address);
    const chosen = addresses.find(a => a.address === body.address) || networkSettings.resolve(lport).chosen;
    if (!chosen) throw new Error('Conecte o PC a uma rede privada Wi-Fi ou Ethernet.');
    const token = security.access.issue();
    const link = `http://${chosen.address}:${lport}/${token ? '#nexus-link=' + token : ''}`;
    pruneClients();
    json(res, 200, { link, address: chosen.address, qr: await QRCode.toDataURL(link, { width: 260, margin: 2 }) });
    return true;
  }
  if (route === '/api/alexa' && req.method === 'POST') {
    admin();
    const body = await readBody(req);
    if (typeof body.enabled !== 'boolean') throw new Error('enabled inválido.');
    store.data.alexaEnabled = body.enabled;
    store.save();
    if (body.enabled) alexa.start(); else alexa.stop();
    broadcast();
    json(res, 200, alexa.snapshot());
    return true;
  }
  if (route === '/api/alexa/discover' && req.method === 'POST') {
    admin();
    alexa.openDiscovery();
    json(res, 200, alexa.snapshot());
    return true;
  }
  if (route === '/api/alexa/approve' && req.method === 'POST') {
    admin();
    alexa.approve((await readBody(req)).ip);
    json(res, 200, alexa.snapshot());
    return true;
  }
  if (route === '/api/alexa/revoke' && req.method === 'POST') {
    admin();
    const body = await readBody(req);
    alexa.data.peers = alexa.data.peers.filter(ip => ip !== body.ip);
    alexa.save();
    json(res, 200, alexa.snapshot());
    return true;
  }
  return false;
}

module.exports = { handleSystemRoutes };
