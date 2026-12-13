#!/usr/bin/env node
// Run on the *built* tree. Never serve the repository as a fallback.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {chromium} = require('playwright');
const site = path.resolve(process.argv[2] || '_site');
const origin = 'http://pages.test';

function checkArtifact() {
  const pages = ['index.html', 'island.html', 'world.html', 'editorial.html',
    'courtyard-2025.html', 'garden.html', 'journey/index.html', 'photos/index.html',
    'works/index.html', 'writing/index.html'];
  const publicData = ['cv', 'essays', 'media', 'photos', 'works'].map(n => 'data/' + n + '.json');
  const allowed = new Set([...pages, 'CNAME', 'assets', 'vendor', 'data', 'writing', 'works', 'photos', 'journey']);
  assert(fs.lstatSync(site).isDirectory(), 'Expected a real output directory');
  for (const name of fs.readdirSync(site)) assert(allowed.has(name), 'Unexpected top-level output: ' + name);
  for (const name of fs.readdirSync(path.join(site, 'data'))) {
    assert(publicData.includes('data/' + name), 'Unexpected file in published data: ' + name);
  }
  for (const entry of fs.readdirSync(site, {recursive: true, withFileTypes: true})) {
    assert(entry.isFile() || entry.isDirectory(), 'Refusing link or special file: ' + entry.name);
    assert(!entry.name.startsWith('.'), 'Hidden file in output: ' + entry.name);
  }
  const files = execFileSync('git', ['ls-files', '-z'], {encoding: 'utf8'}).split('\0');
  const runtime = files.filter(f => /^(?:assets|vendor)\/.+\.(?:js|css|glb|woff2|json)$|^writing\/.+\/index\.html$/.test(f));
  for (const file of [...pages, ...publicData, ...runtime, 'CNAME']) {
    const built = fs.readFileSync(path.join(site, file));
    assert(built.length && built.equals(fs.readFileSync(file)), 'Missing or changed static output: ' + file);
  }
  assert.equal(fs.readFileSync(path.join(site, 'CNAME'), 'utf8').trim(), 'maniforld.com');
  console.log('Verified static pages, runtime assets, public data and domain.');
}

async function smoke(browser, url, viewport, exercise) {
  const page = await browser.newPage({viewport, serviceWorkers: 'block', reducedMotion: 'reduce',
    isMobile: viewport.width < 500, hasTouch: viewport.width < 500});
  page.setDefaultTimeout(90000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + new URL(r.url()).pathname); });
  await page.route('**/*', async route => {
    const u = new URL(route.request().url());
    if (u.origin !== origin) return route.abort();
    const file = path.resolve(site, '.' + decodeURIComponent(u.pathname) + (u.pathname.endsWith('/') ? 'index.html' : ''));
    if (!file.startsWith(site + path.sep) || !fs.statSync(file, {throwIfNoEntry: false})?.isFile()) {
      return route.fulfill({status: 404, body: ''});
    }
    return route.fulfill({path: file});
  });
  try {
    await page.goto(origin + url);
    await exercise(page);
    assert.deepEqual(errors, []);
    console.log('Passed', url, viewport.width + 'x' + viewport.height);
  } catch (e) {
    console.error(url, errors, await page.locator('#error:visible, .fallback:visible').allTextContents().catch(() => []));
    throw e;
  } finally {
    await page.close();
  }
}

// No frozen scene snapshot: measure the rendered terrain, not the analytic height function.
// Ground fields sit 52 mm over the triangulated terrain, bronze 16 mm higher.
function checkScene(flat) {
  const g = window.__garden;
  const requireThat = (test, msg) => { if (!test) throw Error(msg); };
  requireThat(!g.renderer.getContext().isContextLost() && g.quality.triangles > 0, 'WebGL did not render');
  const plan = flat ? g.masterplan : g.exploration;
  requireThat(plan && (flat ? !g.exploration : !g.masterplan), 'Wrong island mode');
  const count = flat ? plan.forecourts.length : plan.places.length;
  requireThat(count > 0 && count === (flat ? g.landmarks.length : window.IslandExplorationGeography.places.length),
    'Destination count differs from the live catalogue');
  let vertices = 0;
  if (flat) {
    const layers = new Map([['works-grid', .068], ['service-guides', .068], ['forecourt-works', .052], ['forecourt-services', .052]]);
    g.roadSurface.settle();
    plan.root.traverse(o => {
      if (!o.isMesh || !layers.has(o.name)) return;
      const p = o.geometry.attributes.position;
      requireThat(p?.count > 0, 'Missing surface vertices: ' + o.name);
      for (let i = 0; i < p.count; i++) {
        const offset = p.getY(i) - g.renderedTerrainHeight(p.getX(i), p.getZ(i));
        requireThat(Math.abs(offset - layers.get(o.name)) < .001, 'Bad ' + o.name + ' offset: ' + offset);
      }
      vertices += p.count;
      layers.delete(o.name);
    });
    requireThat(!layers.size, 'Missing layers: ' + [...layers]);
  } else {
    requireThat(window.IslandExplorationRoadBake?.used === true, 'Production road bake fell back to live generation');
    const ids = new Set(plan.journeys.routes.map(r => r.id));
    plan.root.traverse(o => {
      if (o.name !== 'terrain-clipped-world-road') return;
      const p = o.geometry.attributes.position;
      requireThat(ids.delete(o.userData.routeId) && p.count > 0 && p.count % 3 === 0 &&
        p.array.every(Number.isFinite), 'Missing, duplicate or invalid road mesh');
      vertices += p.count;
    });
    requireThat(!ids.size && vertices > 0, 'Routes without rendered roads: ' + [...ids]);
  }
  return {count, vertices};
}

async function island(page, flat) {
  await page.waitForFunction(() => !document.querySelector('#error').hidden ||
    (window.__garden?.quality.triangles > 0 && !document.querySelector('#start').disabled));
  assert(await page.locator('#error').isHidden(), 'Island fallback visible');
  const metrics = await page.evaluate(checkScene, flat);
  console.log('Scene', metrics);
  await page.locator('#start').click();
  const button = page.locator(flat ? '.mapbox' : '#explore-map-button');
  await button.click();
  const dialog = page.locator(flat ? '#atlas' : '#explore-atlas');
  await dialog.waitFor({state: 'visible'});
  assert.equal(await dialog.locator(flat ? 'button[data-index]' : 'button[data-place]').count(), metrics.count);
  await page.keyboard.press('Escape');
  await dialog.waitFor({state: 'hidden'});
  assert.equal(await button.getAttribute('aria-expanded'), 'false');
  assert(await page.locator('#error').isHidden());
}

(async () => {
  checkArtifact();
  if (process.argv.includes('--files-only')) return;
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
  try {
    const desktop = {width: 960, height: 600}, phone = {width: 390, height: 844};
    await smoke(browser, '/', phone, async page => {
      await page.locator('#worksCount b').waitFor();
      assert(Number(await page.locator('#worksCount b').textContent()) > 0);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    });
    await smoke(browser, '/world.html', desktop, async page => {
      await page.waitForFunction(() => window.__harbour?.renderer.info.render.triangles > 0);
      await page.locator('#start').click();
      await page.locator('#btnDir').click();
      await page.locator('#dirList button').first().waitFor();
    });
    await smoke(browser, '/island.html', phone, page => island(page, false));
    await smoke(browser, '/?courtyard=1', desktop, page => island(page, true));
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
