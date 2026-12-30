'use strict';

async function handleStudioRoutes(ctx) {
  const { req, res, route, admin, readBody, json, broadcast, snapshot, security, studio, draftPreview } = ctx;

  const cloneEffect = route.match(/^\/api\/studio\/effects\/([a-f0-9]{24})\/duplicate$/);
  if (cloneEffect && req.method === 'POST') {
    admin();
    const body = await readBody(req);
    if (Object.keys(body).some(k => k !== 'name')) throw Error('Comando de cópia inválido.');
    const id = await studio.duplicate(cloneEffect[1], body.name);
    json(res, 200, { id, ...studio.snapshot(true) });
    return true;
  }
  if (route === '/api/studio' && req.method === 'GET') {
    json(res, 200, studio.snapshot(true));
    return true;
  }
  if (route === '/api/studio/draft' && req.method === 'POST') {
    admin();
    const body = await readBody(req, 256 * 1024);
    if (Object.keys(body).some(k => !['source', 'values', 'profileId'].includes(k)) || body.profileId !== undefined && !/^[a-f0-9-]{36}$/.test(body.profileId)) throw Error('Comando de prévia inválido.');
    json(res, 200, await draftPreview.create(body.source, body.values, body.profileId));
    return true;
  }
  const draftRoute = route.match(/^\/api\/studio\/draft\/([a-f0-9]{48})$/);
  if (draftRoute && req.method === 'GET') {
    admin();
    draftPreview.watch(draftRoute[1], res, () => security.session(req)?.admin);
    return true;
  }
  if (draftRoute && req.method === 'DELETE') {
    admin();
    draftPreview.remove(draftRoute[1]);
    json(res, 200, { stopped: true });
    return true;
  }
  if (route === '/api/studio/play' && req.method === 'POST') {
    const body = await readBody(req);
    if (!body || Object.keys(body).some(k => !['activeId', 'values', 'enabled'].includes(k))) throw Error('Comando de efeito inválido.');
    studio.configure(body);
    json(res, 200, studio.snapshot(true));
    return true;
  }
  if (route === '/api/studio/recover' && req.method === 'POST') {
    const body = await readBody(req);
    if (!body || Object.keys(body).some(k => k !== 'action')) throw Error('Comando de recuperação inválido.');
    await studio.recover(body.action);
    broadcast();
    json(res, 200, studio.snapshot(true));
    return true;
  }
  if (route === '/api/studio' && req.method === 'POST') {
    admin();
    studio.configure(await readBody(req, 128 * 1024));
    json(res, 200, studio.snapshot(true));
    return true;
  }
  if (route === '/api/studio/preview' && req.method === 'GET') {
    studio.watch(req, res, () => security.session(req));
    return true;
  }
  if (route === '/api/studio/import' && req.method === 'POST') {
    admin();
    const body = await readBody(req, 256 * 1024);
    const id = await studio.import(body.source);
    json(res, 200, { id, ...studio.snapshot(true) });
    return true;
  }
  if (route === '/api/studio/profiles' && req.method === 'POST') {
    admin();
    studio.profile(await readBody(req));
    broadcast();
    json(res, 200, snapshot());
    return true;
  }
  const effectRoute = route.match(/^\/api\/studio\/effects\/([a-f0-9]{24})$/);
  if (effectRoute && req.method === 'DELETE') {
    admin();
    studio.remove(effectRoute[1]);
    json(res, 200, studio.snapshot(true));
    return true;
  }
  return false;
}

module.exports = { handleStudioRoutes };
