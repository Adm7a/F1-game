#!/usr/bin/env node
/**
 * Browser smoke test for Grand Prix 3D.
 * Uses a local Playwright install when present, otherwise the shared Playwright
 * runtime on this machine. No game code is mocked.
 */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { createStaticServer } from '../scripts/serve.mjs';

async function loadPlaywright() {
  const candidates = [
    process.env.PLAYWRIGHT_PATH,
    'playwright',
    '/opt/appjet/browser/node_modules/playwright/index.js',
  ].filter(Boolean);
  let lastError;
  for (const candidate of candidates) {
    try {
      const mod = await import(candidate.startsWith('/') ? pathToFileURL(candidate).href : candidate);
      return mod.chromium ? mod : mod.default;
    } catch (error) {
      lastError = error;
    }
  }
  throw new Error(`Playwright is required for test:browser (npm i -D playwright or set PLAYWRIGHT_PATH). ${lastError?.message || ''}`);
}

const executablePath = [
  process.env.CHROMIUM_PATH,
  '/opt/appjet/browser-binaries/chromium-1234/chrome-linux64/chrome',
  '/home/user/.cache/ms-playwright/chromium-1234/chrome-linux64/chrome',
].find((p) => p && existsSync(p));

const { chromium } = await loadPlaywright();
const server = createStaticServer();
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const baseUrl = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({
  headless: true,
  executablePath,
  args: ['--no-sandbox', '--ignore-gpu-blocklist', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});

const errors = [];
const attachErrors = (page, label) => {
  page.on('pageerror', (error) => errors.push(`${label} pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`${label} console: ${message.text()}`);
  });
};
const pageValue = (page, expression) => page.evaluate((expr) => {
  // Game top-level let/const values live in the global lexical scope.
  return Function(`return (${expr})`)();
}, expression);

try {
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await desktop.newPage();
  attachErrors(page, 'desktop');
  await page.goto(baseUrl, { waitUntil: 'load' });
  await page.waitForSelector('#hq', { state: 'visible' });
  assert.equal(await page.textContent('#logo'), 'GRAND PRIX3D');
  assert.equal(await pageValue(page, "state"), 'menu', 'menu should be active after load');
  assert.equal(await page.locator('#boot-error').isVisible(), false, 'boot fallback must stay hidden when WebGL starts');

  // Menu → Quick race → countdown → playable race
  await page.click('#hq');
  await page.waitForFunction("getComputedStyle(document.querySelector('#menu')).display === 'none'");
  assert.equal(await pageValue(page, "session"), 'race');
  assert.equal(await pageValue(page, "state"), 'count');
  assert.equal(await page.locator('#pad').isVisible(), true, 'touch controls container is available');
  assert.equal(await page.locator('#ui').isVisible(), true, 'race HUD should be visible');

  // Confirm the countdown loop is ticking. The physics uses a 40 ms clamped step,
  // which is deliberately slow under headless software WebGL, so fast-forward
  // only the remaining countdown value after proving it advances.
  const startCount = await pageValue(page, 'count');
  await page.waitForFunction(`count < ${startCount - 0.01}`, null, { timeout: 8000 });
  await page.evaluate(() => { Function('count = 0.02')(); });
  await page.waitForFunction("state === 'play'", null, { timeout: 8000 });
  assert.equal(await page.locator('#msg').isVisible(), false, 'countdown message should clear when racing');

  // Drive: hold throttle until speed rises and race clock advances.
  await page.keyboard.down('ArrowUp');
  await page.waitForFunction('speed > 1', null, { timeout: 10000 });
  await page.waitForTimeout(600);
  await page.keyboard.up('ArrowUp');
  const driven = await pageValue(page, "({state,speed,clock,prog})");
  assert.ok(driven.speed > 1, `car should accelerate (speed=${driven.speed})`);
  assert.ok(driven.clock > 0, 'race clock should advance');

  // Escape pauses and resumes.
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#pz').isVisible(), true, 'Escape should open pause');
  assert.equal(await pageValue(page, "uPause"), true);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#pz').isVisible(), false, 'Escape should resume');
  assert.equal(await pageValue(page, "uPause"), false);

  // Pit modal and pause must not stack or freeze the game on Escape.
  await page.keyboard.press('KeyP');
  assert.equal(await page.locator('#pit').isVisible(), true, 'P should open pit modal');
  assert.equal(await pageValue(page, "paused"), true);
  assert.equal(await page.locator('#pz').isVisible(), false, 'pit modal must not also show pause');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#pit').isVisible(), false, 'Escape should close pit modal');
  assert.equal(await page.locator('#pz').isVisible(), false, 'closing pit modal should resume, not pause');
  assert.equal(await pageValue(page, "paused"), false);
  assert.equal(await pageValue(page, "uPause"), false);
  assert.equal(await pageValue(page, "state"), 'play');
  await page.waitForFunction(`clock > ${driven.clock}`, null, { timeout: 10000 });
  const resumedClock = await pageValue(page, "clock");
  assert.ok(resumedClock > driven.clock, 'race simulation must resume after closing pit modal');

  // Escape during the pit modal after a real pause cannot leave stale state.
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#pz').isVisible(), true);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#pz').isVisible(), false);

  // Return to main menu through pause.
  await page.keyboard.press('Escape');
  await page.click('#pzm');
  assert.equal(await page.locator('#hq').isVisible(), true, 'main menu should be visible after leaving race');
  assert.equal(await pageValue(page, "state"), 'menu');
  assert.equal(await page.locator('#ui').isVisible(), false);
  await desktop.close();

  // Mobile portrait: launch and verify safe, non-overlapping touch control layout.
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  const phone = await mobile.newPage();
  attachErrors(phone, 'mobile');
  await phone.goto(baseUrl, { waitUntil: 'load' });
  await phone.waitForSelector('#hq', { state: 'visible' });
  await phone.click('#hq');
  await phone.waitForFunction("getComputedStyle(document.querySelector('#menu')).display === 'none'");
  assert.equal(await phoneValue(phone, "S.q"), 0, 'coarse pointer defaults to Low quality');
  assert.equal(await phone.locator('#hud').isVisible(), false, 'top HUD should stay hidden in portrait');
  const controls = await phone.evaluate(() => {
    const ids = ['L', 'R', 'D', 'E', 'B', 'G'];
    const rects = {};
    for (const id of ids) {
      const r = document.getElementById(id).getBoundingClientRect();
      rects[id] = { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
    }
    return { rects, width: innerWidth, height: innerHeight };
  });
  for (const [id, r] of Object.entries(controls.rects)) {
    assert.ok(r.width > 20 && r.height > 20, `${id} should be tappable`);
    assert.ok(r.left >= 0 && r.top >= 0 && r.right <= controls.width && r.bottom <= controls.height, `${id} must stay inside the viewport (${JSON.stringify(r)})`);
  }
  const overlap = (a, b) => Math.min(a.right, b.right) > Math.max(a.left, b.left) && Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top);
  for (const [a, b] of [['L', 'R'], ['D', 'E'], ['D', 'G'], ['D', 'B'], ['E', 'G'], ['E', 'B'], ['B', 'G'], ['D', 'L'], ['E', 'L'], ['B', 'L'], ['D', 'R'], ['E', 'R']]) {
    assert.equal(overlap(controls.rects[a], controls.rects[b]), false, `${a} and ${b} touch targets must not overlap`);
  }
  await mobile.close();

  assert.deepEqual(errors, [], `browser errors were reported:\n${errors.join('\n')}`);
  console.log('Browser flow passed: menu, quick race, driving, pause/resume, pit modal/Escape, return to menu, mobile portrait controls.');
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
