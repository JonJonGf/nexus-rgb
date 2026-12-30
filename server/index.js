'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { Store } = require('./store');
const {NetworkSettings}=require('./network-settings');
const { presets } = require('./presets');
const { Security, RateLimiter } = require('./security');
const { Hardware } = require('./hardware');
const { Alexa } = require('./alexa');
const network = require('./network');
const VERSION = require('../package.json').version;
const { ports } = require('./ports');
const { Studio } = require('./studio');
const { DraftPreview } = require('./draft-preview');
const { FirstUse } = require('./first-use');
const { Backups } = require('./backup');
const { Resources } = require('./resources');
const { Conflicts } = require('./conflicts');
const { Experiences } = require('./experiences');
const { Room } = require('./room');
const { Cooling } = require('./cooling');
const { installedCooling } = require('./cooling-installation');
const { DeviceReconnect } = require('./device-reconnect');
const { ControllerRecovery } = require('./controller-recovery');
const { handleSystemRoutes } = require('./routes/system');
const { handleExperiencesRoutes } = require('./routes/experiences');
const { handleStudioRoutes } = require('./routes/studio');
const { handleLightingRoutes } = require('./routes/lighting');
function readBody(req, maximum = 8192) {
  return new Promise((resolve, reject) => {
    if (!(req.headers['content-type'] || '').match(/^application\/json(?:;\s*charset=utf-8)?$/i)) return reject(Object.assign(new Error('Use application/json.'), { status: 415 }));
    const declared = Number(req.headers['content-length']);
    if (declared > maximum) { req.resume(); return reject(Object.assign(new Error('Requisição muito grande.'), { status: 413 })); }
    let length = 0; const chunks = []; let done = false;
    const timer = setTimeout(() => { done = true; reject(Object.assign(new Error('Requisição expirou.'), { status: 408 })); }, 10000);
    req.on('data', chunk => {
      if (done) return;
      length += chunk.length;
      if (length > maximum) { done = true; clearTimeout(timer); reject(Object.assign(new Error('Requisição muito grande.'), { status: 413 })); return; }
      chunks.push(chunk);
    });
    req.on('end', () => {
      clearTimeout(timer); if (done) return;
      try { const body = JSON.parse(Buffer.concat(chunks).toString('utf8')); if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error(); resolve(body); }
      catch { reject(Object.assign(new Error('JSON inválido.'), { status: 400 })); }
    });
    const aborted = () => { clearTimeout(timer); if (!done) { done = true; reject(Object.assign(new Error('Conexão interrompida.'), { status: 400 })); } };
    req.on('error', aborted); req.on('aborted', aborted);
  });
}
async function createApp(options = {}) {
  const configuredPorts = ports(options);
  const directory = options.directory || process.env.NEXUS_DATA_DIR || path.join(__dirname, '..', 'data');
  fs.mkdirSync(directory, { recursive: true });
  const firstUse=new FirstUse(directory,options.disableWelcome===true);
  const getInterfaces = options.getInterfaces || network.adapters;
  const networkSettings=new NetworkSettings(directory,getInterfaces);
  const store = options.store || new Store(directory); const security = new Security(directory, getInterfaces);
  const hardware = options.hardware || new Hardware(store, { port: configuredPorts.sdk });
  const localPort = configuredPorts.panel;
  const clients = new Set();
  const readRate = new RateLimiter(240), writeRate = new RateLimiter(180), signalRate = new RateLimiter(900), liveRate = new RateLimiter(900), heavyRate = new RateLimiter(60), assetRate = new RateLimiter(512), globalRate = new RateLimiter(2000);
  let local, heartbeat;
  const snapshot = () => ({ version: VERSION, library: store.data.library || {favorites:[],categories:{},transitionMs:0}, master: store.data.master, hardware: hardware.snapshot(), presets, profiles: store.data.profiles.map(p => ({ id: p.id, name: p.name, color: p.master.color, settings: p.master, deviceCount: Object.keys(p.devices || {}).length, spatial: Boolean(p.studio?.enabled), ...studio.profileInfo(p) })), alexa: { enabled: store.data.alexaEnabled, status: alexa.status }, performance: store.data.performance || { fps: 20 }, studio: studio.snapshot() });
  const broadcast = () => {
    if(!clients.size)return;
    const message = `data: ${JSON.stringify(snapshot())}\n\n`;
    for (const client of clients) {
      if (!security.session(client.req) || client.res.destroyed || client.res.writableLength > 256 * 1024) { client.res.end(); clients.delete(client); continue; }
      client.res.write(message);
    }
  };
  const pruneClients = () => {
    for (const client of clients) {
      if (!security.session(client.req)) { client.res.end(); clients.delete(client); }
    }
    studio.pruneClients();
  };
  const alexa = new Alexa(store, hardware, directory, broadcast, { port: configuredPorts.alexa, getInterfaces });
  const studio = new Studio(store, hardware, directory, broadcast, options.studio); hardware.studio = studio;
  const draftPreview = new DraftPreview(studio);
  const backups = new Backups(store,studio,directory);
  const installed = installedCooling(path.resolve(__dirname,'..'));
  const cooling=new Cooling(directory,options.cooling ?? installed);
  const controllerRecovery = new ControllerRecovery(hardware, {
    enabled: process.platform === 'win32' && process.env.NEXUS_SUPERVISED === '1' && installed.allowHardware === true && !options.disableHardware
  });
  const reconnectDevices=new DeviceReconnect(store,hardware,directory);
  const resources = new Resources({additional:()=>cooling.resourceRows()});
  const conflicts = options.conflicts || new Conflicts();
  const experiences = new Experiences(store,hardware,studio,directory,broadcast);
  hardware.experiences = experiences; studio.experiences = experiences;
  const room=new Room(hardware,studio,directory,broadcast,{getInterfaces,...options.room});hardware.room=room;
  hardware.on('change', broadcast);
  function headers(res) {
    res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer'); res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), usb=(), payment=()');
    res.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; manifest-src 'self'; font-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'");
  }
  function json(res, status, data) { if (res.destroyed) return; res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(data)); }
  const assets = new Map([
    ['/preview-stream.js',['preview-stream.js','application/javascript; charset=utf-8']],
    ['/device-reconnect.js',['device-reconnect.js','application/javascript; charset=utf-8']],
    ['/cooling-model.js',['cooling-model.js','application/javascript; charset=utf-8']],
    ['/cooling.js',['cooling.js','application/javascript; charset=utf-8']],
    ['/cooling.css',['cooling.css','text/css; charset=utf-8']],
    ['/experiences.js',['experiences.js','application/javascript; charset=utf-8']],
    ['/experiences.css',['experiences.css','text/css; charset=utf-8']],
    ['/live-model.js',['live-model.js','application/javascript; charset=utf-8']],
    ['/help',['help.html','text/html; charset=utf-8']],
    ['/code-preview.js',['code-preview.js','application/javascript; charset=utf-8']],
    ['/recipe.js', ['recipe.js', 'application/javascript; charset=utf-8']],
    ['/effects-guide', ['effects-guide.html', 'text/html; charset=utf-8']], ['/effects-guide.html', ['effects-guide.html', 'text/html; charset=utf-8']],
    ['/effects-guide.css', ['effects-guide.css', 'text/css; charset=utf-8']],
    ['/en.js', ['en.js', 'application/javascript; charset=utf-8']], ['/i18n.js', ['i18n.js', 'application/javascript; charset=utf-8']],
    ['/map-model.js', ['map-model.js', 'application/javascript; charset=utf-8']], ['/workspace.js', ['workspace.js', 'application/javascript; charset=utf-8']],
    ['/calibration.js', ['calibration.js', 'application/javascript; charset=utf-8']],
    ['/backups.js', ['backups.js','application/javascript; charset=utf-8']],
    ['/health.js', ['health.js','application/javascript; charset=utf-8']],
    ['/library.js', ['library.js','application/javascript; charset=utf-8']],
    ['/updates', ['updates.html','text/html; charset=utf-8']], ['/updates.html', ['updates.html','text/html; charset=utf-8']],
    ['/updates.js', ['updates.js','application/javascript; charset=utf-8']], ['/updates.css', ['updates.css','text/css; charset=utf-8']], ['/release-model.js', ['release-model.js','application/javascript; charset=utf-8']],
    ['/', ['index.html', 'text/html; charset=utf-8']], ['/index.html', ['index.html', 'text/html; charset=utf-8']],
    ['/app.js', ['app.js', 'application/javascript; charset=utf-8']], ['/style.css', ['style.css', 'text/css; charset=utf-8']],
    ['/studio.js', ['studio.js', 'application/javascript; charset=utf-8']], ['/studio.css', ['studio.css', 'text/css; charset=utf-8']], ['/spatial.js', ['spatial.js', 'application/javascript; charset=utf-8']],
    ['/manifest.json', ['manifest.json', 'application/manifest+json']], ['/sw.js', ['sw.js', 'application/javascript; charset=utf-8']],
    ['/icon-192.png', ['icon-192.png', 'image/png']], ['/icon-512.png', ['icon-512.png', 'image/png']]
  ]);
  async function request(req, res) {
    headers(res);
    const ip = network.normalize(req.socket.remoteAddress); const isLocal = network.loopback(ip);
    const lport = local?.address()?.port || localPort;
    if (!isLocal && !network.sameSubnet(ip, getInterfaces())) return json(res, 403, { error: 'Este aplicativo atende somente a rede local.' });
    if (!network.allowedHost(req.headers.host, lport, getInterfaces())) return json(res, 403, { error: 'Host inválido.' });
    if (req.headers['x-forwarded-for'] || req.headers.forwarded || req.headers['x-forwarded-host']) return json(res, 403, { error: 'Proxies não são permitidos.' });
    const origin = `${req.socket.encrypted ? 'https' : 'http'}://${req.headers.host}`;
    if (req.headers.origin && req.headers.origin !== origin) return json(res, 403, { error: 'Origem não autorizada.' });
    if (req.headers['sec-fetch-site'] === 'cross-site') return json(res, 403, { error: 'Origem não autorizada.' });
    const url = new URL(req.url, origin); const route = url.pathname;
    const isAsset = ['GET', 'HEAD'].includes(req.method) && assets.has(route);
    const isHeavy = route === '/api/devices/reconnect/review' || route === '/api/devices/reconnect/apply' || route === '/api/studio/import' || route === '/api/studio/draft' || /^\/api\/studio\/effects\/[a-f0-9]{24}\/duplicate$/.test(route) || route === '/api/backups' || route.startsWith('/api/backups/') || route === '/api/resources' || route === '/api/diagnostics' || route === '/api/conflicts' || route === '/api/link' || route === '/api/alexa/discover';
    const budget = isAsset ? assetRate : route==='/api/experiences/live' ? liveRate : route==='/api/experiences/signal' ? signalRate : isHeavy ? heavyRate : ['GET', 'HEAD'].includes(req.method) ? readRate : writeRate;
    if (!budget.take(ip) || !globalRate.take('all')) return json(res, 429, { error: 'Muitas requisições. Aguarde um minuto.' });
    if (route === '/api/health' && req.method === 'GET' && isLocal) {
      const lan = networkSettings.resolve(lport);
      return json(res, 200, { ready: true, application: 'nexus-rgb', version: VERSION, lanUrl: lan.lanUrl, lanAccess: security.access.config.mode, hardware: { connected: hardware.connected, devices: hardware.snapshot().devices.length, ...(typeof hardware.detecting === 'boolean' ? { detecting: hardware.detecting } : {}), ...(hardware.controllerHung ? { controllerHung: true } : {}), ...(controllerRecovery.enabled ? { recovery: controllerRecovery.snapshot() } : {}) } });
    }
    if (req.method === 'OPTIONS') return json(res, 405, { error: 'Método não permitido.' });
    if (!['GET', 'HEAD'].includes(req.method)) {
      if (req.headers.origin !== origin || req.headers['x-nexus-client'] !== 'web') return json(res, 403, { error: 'Requisição sem proteção de origem.' });
    }
    if (route === '/api/session/local' && req.method === 'POST') {
      if (!isLocal) return json(res, 403, { error: 'Apenas no PC.' });
      res.setHeader('Set-Cookie', security.cookie(security.newAdmin(), !!req.socket.encrypted, 8 * 3600));
      return json(res, 200, { admin: true, welcome: firstUse.take() });
    }
    if(route==='/api/session/lan'&&req.method==='POST'){
      if(isLocal)return json(res,403,{error:'Use este link no celular ou tablet da mesma rede.'});
      const body=await readBody(req);
      if(Object.keys(body).some(k=>k!=='token')||security.access.config.mode!=='authorized'||!security.access.accepts(body.token))return json(res,401,{error:'Link de acesso inválido ou revogado.'});
      res.setHeader('Set-Cookie',`nexus_access=${body.token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=2592000${req.socket.encrypted?'; Secure':''}`);
      return json(res,200,{admin:false});
    }
    const session = security.session(req);
    if (route.startsWith('/api/')) {
      if (!session) return json(res, 401, { error: !isLocal&&security.access.config.mode!=='open'?'Use um link autorizado ou confira o modo de acesso no PC.':'Abra o painel neste computador para iniciar a sessão local.' });
      const admin = () => { if (!session.admin || !isLocal) throw Object.assign(new Error('Este ajuste só pode ser feito no PC.'), { status: 403 }); };
      if (route === '/api/session' && req.method === 'GET') return json(res, 200, { admin: session.admin });
      if (route === '/api/state' && req.method === 'GET') return json(res, 200, snapshot());
      if (route === '/api/events' && req.method === 'GET') {
        if (clients.size >= 16) return json(res, 503, { error: 'Limite de conexões.' });
        res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', 'Connection': 'keep-alive' });
        res.write(`retry: 3000\ndata: ${JSON.stringify(snapshot())}\n\n`); const client = { req, res }; clients.add(client);
        res.on('close', () => clients.delete(client)); res.on('error', () => clients.delete(client)); return;
      }
      const routeContext = {
        req, res, route, ip, session, isLocal, admin, readBody, json, broadcast, pruneClients, snapshot,
        security, cooling, resources, conflicts, backups, experiences, room,
        store, hardware, studio, draftPreview, alexa, reconnectDevices,
        networkSettings, getInterfaces, lport, configuredPorts, directory, heavyRate
      };
      for (const handle of [handleSystemRoutes, handleExperiencesRoutes, handleStudioRoutes, handleLightingRoutes]) {
        if (await handle(routeContext)) return;
      }
      return json(res, 405, { error: 'Rota ou método não disponível.' });
    }
    const asset = assets.get(route);
    if (!asset || !['GET', 'HEAD'].includes(req.method)) return json(res, 404, { error: 'Página não encontrada.' });
    if (route === '/updates' || route === '/updates.html') res.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self' https://api.github.com; font-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'");
    res.writeHead(200, { 'Content-Type': asset[1] });
    if (req.method === 'HEAD') return res.end();
    res.end(fs.readFileSync(path.join(__dirname, '..', 'public', asset[0])));
  }
  const handler = (req, res) => request(req, res).catch(error => {
    if (!res.headersSent) json(res, error.status || 400, { error: error.message, ...(error.backupEffect ? {backupEffect:error.backupEffect} : {}) }); else res.end();
  });
  local = http.createServer(handler);
  local.requestTimeout = 15000; local.headersTimeout = 10000; local.keepAliveTimeout = 5000; local.maxConnections = 64; local.maxRequestsPerSocket = 100;
  async function start() {
    const listen = (server, port, host) => new Promise((resolve, reject) => { server.once('error', reject); server.listen(port, host, () => { server.removeListener('error', reject); resolve(); }); });
    try { await listen(local, localPort, options.listenHost||'0.0.0.0'); }
    catch (error) { await stop(); if (['EADDRINUSE', 'EACCES'].includes(error.code)) error.message = `Não foi possível abrir a porta ${localPort} do painel (${error.code}). No ícone do Nexus perto do relógio, abra Configurar portas, escolha outra porta e aplique.`; throw error; }
    local.on('error', error => console.error('Servidor:', error.code));
    heartbeat = setInterval(() => { controllerRecovery.check(); for (const client of clients) { if (!security.session(client.req)||client.res.destroyed||client.res.writableLength>256*1024) { client.res.end(); clients.delete(client); } else client.res.write(': keepalive\n\n'); } }, 15000);
    if (!options.disableHardware && process.env.NEXUS_DISABLE_HARDWARE !== '1') hardware.start();
    if (!options.disableAlexa) alexa.start();
    cooling.start();
    console.log(`Nexus RGB ${VERSION}: http://127.0.0.1:${local.address().port} | LAN local`);
    return { localPort: local.address().port };
  }
  async function stop() {
    clearInterval(heartbeat);controllerRecovery.close();await cooling.close();await room.close(); experiences.close(); draftPreview.close(); studio.stop(); hardware.stop(); alexa.stop();
    for (const client of clients) client.res.end(); clients.clear();
    local.closeAllConnections(); if (local.listening) await new Promise(resolve => local.close(resolve));
  }
  return { start, stop, local, store, security, hardware, alexa, studio, draftPreview, experiences, room, cooling, snapshot };
}
if (require.main === module) {
  let app, stopping = false;
  const shutdown = async () => { if (stopping) return; stopping = true; await app?.stop(); process.exit(0); };
  createApp().then(async value => { app = value; if (stopping) { await app.stop(); process.exit(0); } await app.start(); }).catch(error => { console.error(error); process.exitCode = 1; app?.stop(); });
  process.on('SIGINT', shutdown); process.on('SIGTERM', shutdown);
  if (process.env.NEXUS_SUPERVISED === '1') {
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', chunk => { if (chunk.includes('shutdown')) shutdown(); });
    process.stdin.on('end', shutdown);
    process.stdin.unref?.();
  }
  process.on('uncaughtException', error => { console.error('Falha fatal:', error.message); process.exit(1); });
  process.on('unhandledRejection', error => { console.error('Falha fatal:', error?.message); process.exit(1); });
}
module.exports = { createApp, readBody };
