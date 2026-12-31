'use strict';
const { test, expect } = require('./fixture');
test.use({ serviceWorkers: 'block' });

test('diagnóstico recente da Alexa exibe rotas, status, alcance e orientação em PT e EN', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const now = Date.now();
  await page.route('**/api/network', route => route.fulfill({
    json: {
      urls: [{ name: 'Ethernet', address: '192.168.50.10', url: 'http://192.168.50.10:5050' }],
      selectedAddress: '192.168.50.10',
      lanUrl: 'http://192.168.50.10:5050',
      ports: { panel: 5050, sdk: 6743, alexa: 80, discovery: 1900 },
      dataDirectory: 'data',
      uptime: 600,
      memoryMB: 64,
      alexa: {
        enabled: true,
        status: 'Ponte local ativa',
        lightName: 'Iluminação Nexus',
        candidates: [],
        peers: ['192.168.50.20'],
        diagnostics: {
          lastSearch: { at: now - 5000, ip: '192.168.50.20' },
          lastHttp: { at: now - 1000, ip: '192.168.50.20', resource: 'Estado da luz', status: 200, method: 'PUT', responseMs: 6 },
          lastCommand: { at: now - 1000, ip: '192.168.50.20', name: 'Iluminação Nexus', power: false },
          recent: [
            { at: now - 2000, ip: '192.168.50.20', resource: 'Rota Hue desconhecida', status: 404, method: 'GET', responseMs: 2 },
            { at: now - 1500, ip: '192.168.50.20', resource: 'Recusa rápida HTTPS (443)', status: 0, method: 'TLS', responseMs: 0 },
            { at: now - 1000, ip: '192.168.50.20', resource: 'Estado da luz', status: 200, method: 'PUT', power: false, responseMs: 6 },
            { at: now, ip: '192.168.50.20', resource: 'Luz individual', status: 200, method: 'GET', reachable: true, responseMs: 3 }
          ]
        }
      }
    }
  }));

  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/');
  await expect(page.locator('#power')).toBeEnabled();
  await page.locator('.nav[data-page=connect]').click();
  await page.locator('#alexa-recent-details summary').click();
  const items = page.locator('#alexa-recent-list li');
  await expect(items).toHaveCount(4);
  await expect(items.nth(0)).toContainText('GET · Luz individual · HTTP 200 · alcançável · 3 ms');
  await expect(items.nth(1)).toContainText('PUT · Estado da luz · apagar · HTTP 200 · 6 ms');
  await expect(items.nth(2)).toContainText('TLS · Recusa rápida HTTPS (443) · RST');
  await expect(items.nth(3)).toContainText('GET · Rota Hue desconhecida · HTTP 404 · 2 ms');
  await expect(page.locator('#admin-connections')).toContainText('skill Philips Hue');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  await page.evaluate(() => NexusI18n.set('en'));
  await page.locator('.nav[data-page=control]').click();
  await page.locator('.nav[data-page=connect]').click();
  await expect(page.locator('#alexa-recent-details summary')).toHaveText('Recent Echo requests');
  await expect(items.nth(0)).toContainText('GET · Single light · HTTP 200 · reachable · 3 ms');
  await expect(items.nth(1)).toContainText('PUT · Light state · off · HTTP 200 · 6 ms');
  await expect(items.nth(2)).toContainText('TLS · HTTPS fast reject (443) · RST');
  await expect(items.nth(3)).toContainText('GET · Unknown Hue route · HTTP 404 · 2 ms');
  await expect(page.locator('#admin-connections')).toContainText('disable the cloud Philips Hue skill');
  expect(errors).toEqual([]);
});
