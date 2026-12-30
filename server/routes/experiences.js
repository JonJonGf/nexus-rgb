'use strict';

async function handleExperiencesRoutes(ctx) {
  const { req, res, route, session, isLocal, admin, readBody, json, experiences, room } = ctx;

  if (route === '/api/experiences' && req.method === 'GET') {
    json(res, 200, experiences.snapshot(session.admin && isLocal));
    return true;
  }
  if (route === '/api/experiences/settings' && req.method === 'POST') {
    admin();
    json(res, 200, experiences.configure(await readBody(req)));
    return true;
  }
  if (route === '/api/experiences/agent' && req.method === 'GET') {
    admin();
    json(res, 200, experiences.agentConfig());
    return true;
  }
  if (route === '/api/experiences/signal' && req.method === 'POST') {
    admin();
    json(res, 200, experiences.signal(await readBody(req)));
    return true;
  }
  if (route === '/api/room' && req.method === 'GET') {
    admin();
    json(res, 200, room.snapshot());
    return true;
  }
  if (route === '/api/room' && req.method === 'POST') {
    admin();
    json(res, 200, await room.put(await readBody(req)));
    return true;
  }
  const roomRoute = route.match(/^\/api\/room\/([a-f0-9]{24})$/);
  if (roomRoute && req.method === 'DELETE') {
    admin();
    const result = await room.remove(roomRoute[1]);
    json(res, 200, { ...room.snapshot(), ...result });
    return true;
  }
  if (route === '/api/experiences/live' && req.method === 'POST') {
    json(res, 200, experiences.touch(await readBody(req)));
    return true;
  }
  if (route === '/api/experiences/recordings' && req.method === 'POST') {
    json(res, 200, experiences.record(await readBody(req, 65536)));
    return true;
  }
  const recordingRoute = route.match(/^\/api\/experiences\/recordings\/([a-f0-9-]{36})(\/play)?$/);
  if (recordingRoute && req.method === 'POST' && recordingRoute[2]) {
    json(res, 200, experiences.replayRecording(recordingRoute[1]));
    return true;
  }
  if (recordingRoute && req.method === 'DELETE') {
    admin();
    experiences.removeRecording(recordingRoute[1]);
    json(res, 200, experiences.snapshot());
    return true;
  }
  if (route === '/api/experiences/scenes' && req.method === 'POST') {
    admin();
    json(res, 200, experiences.put(await readBody(req, 32768)));
    return true;
  }
  const sceneRoute = route.match(/^\/api\/experiences\/scenes\/([a-f0-9-]{36})$/);
  if (sceneRoute && req.method === 'DELETE') {
    admin();
    experiences.remove(sceneRoute[1]);
    json(res, 200, experiences.snapshot());
    return true;
  }
  if (route === '/api/experiences/play' && req.method === 'POST') {
    const body = await readBody(req);
    if (Object.keys(body).some(k => k !== 'id')) throw Error('Comando inválido.');
    json(res, 200, experiences.play(body.id));
    return true;
  }
  if (route === '/api/experiences/stop' && req.method === 'POST') {
    await readBody(req);
    experiences.stop();
    json(res, 200, experiences.snapshot());
    return true;
  }
  return false;
}

module.exports = { handleExperiencesRoutes };
