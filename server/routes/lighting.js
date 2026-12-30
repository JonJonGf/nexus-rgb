'use strict';
const { presets, applyPreset } = require('../presets');
const { effects } = require('../store');

async function handleLightingRoutes(ctx) {
  const {
    req, res, route, ip, admin, readBody, json, broadcast, snapshot,
    store, hardware, studio, experiences, reconnectDevices, heavyRate
  } = ctx;

  if (route === '/api/settings' && req.method === 'POST') {
    admin();
    store.performance(await readBody(req));
    hardware.setFps?.();
    broadcast();
    json(res, 200, snapshot());
    return true;
  }
  if (route === '/api/library' && req.method === 'POST') {
    admin();
    const keys = [
      ...store.data.profiles.map(p => 'profile:' + p.id),
      ...presets.map(p => 'preset:' + p.id),
      ...effects.map(e => 'motion:' + e),
      ...[...studio.effects.keys()].map(e => 'spatial:' + e)
    ];
    store.library(await readBody(req), keys);
    broadcast();
    json(res, 200, snapshot());
    return true;
  }
  const cloneProfile = route.match(/^\/api\/profiles\/([a-f0-9-]{36})\/duplicate$/);
  if (cloneProfile && req.method === 'POST') {
    admin();
    const body = await readBody(req);
    if (Object.keys(body).some(k => k !== 'name')) throw Error('Comando de cópia inválido.');
    store.duplicateProfile(cloneProfile[1], body.name);
    broadcast();
    json(res, 200, snapshot());
    return true;
  }
  const identifyRoute = route.match(/^\/api\/devices\/([a-f0-9]{24})\/identify$/);
  if (identifyRoute && req.method === 'POST') {
    admin();
    const body = await readBody(req);
    if (Object.keys(body).some(k => !['led', 'stop'].includes(k)) || body.stop !== undefined && typeof body.stop !== 'boolean') throw Error('Comando de identificação inválido.');
    experiences.cancel();
    hardware.identify(identifyRoute[1], body.led, body.stop);
    await hardware.tick();
    json(res, 200, { active: hardware.identification || null });
    return true;
  }
  if (route === '/api/control' && req.method === 'POST') {
    const body = await readBody(req);
    store.master(body);
    if (body.power === false) hardware.cancelIdentification?.();
    experiences.cancel(true, { emit: false });
    hardware.changed();
    broadcast();
    json(res, 200, snapshot());
    return true;
  }
  const presetRoute = route.match(/^\/api\/presets\/([a-z]{1,24})$/);
  if (presetRoute && req.method === 'POST') {
    await readBody(req);
    applyPreset(store, presetRoute[1]);
    experiences.cancel(true, { emit: false });
    hardware.changed();
    broadcast();
    json(res, 200, snapshot());
    return true;
  }
  if (route === '/api/devices/reconnect' && req.method === 'GET') {
    admin();
    json(res, 200, reconnectDevices.catalog());
    return true;
  }
  if (route === '/api/devices/reconnect/review' && req.method === 'POST') {
    admin();
    json(res, 200, reconnectDevices.review(await readBody(req)));
    return true;
  }
  if (route === '/api/devices/reconnect/apply' && req.method === 'POST') {
    admin();
    reconnectDevices.apply(await readBody(req));
    experiences.cancel(true, { emit: false });
    studio.reset({ layoutChanged: true });
    hardware.changed();
    broadcast();
    json(res, 200, { applied: true, ...snapshot() });
    return true;
  }
  const deviceRoute = route.match(/^\/api\/devices\/([a-f0-9]{24})(\/resize)?$/);
  if (deviceRoute && req.method === 'POST') {
    if (deviceRoute[2]) admin();
    const device = hardware.snapshot().devices.find(d => d.id === deviceRoute[1]);
    if (!device) {
      json(res, 404, { error: 'Dispositivo não encontrado.' });
      return true;
    }
    const body = await readBody(req);
    if (deviceRoute[2]) {
      await hardware.resize(device.id, body.zone, body.count);
      experiences.cancel(true, { emit: false });
    } else {
      if (body.effect !== undefined && !device.effects.includes(body.effect)) throw new Error('Efeito não disponível neste dispositivo.');
      if (body.nativeMode !== undefined && !device.modes.some(m => m.id === body.nativeMode)) throw new Error('Modo não disponível neste dispositivo.');
      store.device(device.id, body, hardware.snapshot().devices.map(item => item.id));
      if (body.power === false) hardware.cancelIdentification?.(device.id);
      experiences.cancel(true, { emit: false });
      hardware.changed();
    }
    broadcast();
    json(res, 200, snapshot());
    return true;
  }
  if (route === '/api/profiles' && req.method === 'POST') {
    admin();
    const body = await readBody(req);
    if (Object.hasOwn(body, 'studio')) {
      if ((body.studio?.source !== undefined || body.studio?.recipe !== undefined) && !heavyRate.take(ip)) {
        json(res, 429, { error: 'Muitas requisições. Aguarde um minuto.' });
        return true;
      }
      await studio.saveProfile(null, body);
    } else store.profile(body.name, body.settings);
    broadcast();
    json(res, 200, snapshot());
    return true;
  }
  const profileSourceRoute = route.match(/^\/api\/profiles\/([a-f0-9-]{36})\/effect$/);
  if (profileSourceRoute && req.method === 'GET') {
    admin();
    json(res, 200, studio.profileSource(profileSourceRoute[1]));
    return true;
  }
  const profileRoute = route.match(/^\/api\/profiles\/([a-f0-9-]{36})$/);
  if (profileRoute && req.method === 'POST') {
    store.applyProfile(profileRoute[1]);
    experiences.cancel(true, { emit: false });
    hardware.transition?.(store.data.library?.transitionMs || 0);
    studio.reset();
    hardware.changed();
    broadcast();
    json(res, 200, snapshot());
    return true;
  }
  if (profileRoute && req.method === 'PUT') {
    admin();
    const body = await readBody(req, 256 * 1024);
    if (Object.hasOwn(body, 'studio')) {
      if ((body.studio?.source !== undefined || body.studio?.recipe !== undefined) && !heavyRate.take(ip)) {
        json(res, 429, { error: 'Muitas requisições. Aguarde um minuto.' });
        return true;
      }
      await studio.saveProfile(profileRoute[1], body);
    } else {
      if (Object.keys(body).some(k => !['name', 'settings', 'replaceSpatial'].includes(k)) || body.replaceSpatial !== undefined && typeof body.replaceSpatial !== 'boolean') throw Error('Perfil do mapa inválido.');
      store.updateProfile(profileRoute[1], body.name, body.settings, body.replaceSpatial);
    }
    broadcast();
    json(res, 200, snapshot());
    return true;
  }
  if (profileRoute && req.method === 'DELETE') {
    admin();
    if (experiences.usesProfile(profileRoute[1])) throw Object.assign(Error('Perfil em uso por uma cena ou regra de aplicativo.'), { status: 409 });
    store.data.profiles = store.data.profiles.filter(p => p.id !== profileRoute[1]);
    store.save();
    broadcast();
    json(res, 200, snapshot());
    return true;
  }
  return false;
}

module.exports = { handleLightingRoutes };
