// Browser check of the address search panel on the built site, run against a
// local preview and the geocoder fixtures:
//   node tests/visual/check_address_search.mjs http://localhost:4173/portolan-browser-it/
//
// The script serves tests/fixtures/geocoding/ itself, with Range support and
// CORS, on a free local port, and opens the fixture collections through the
// browser's #/external/ route. Nothing leaves the machine except the basemap
// requests the browser already makes.
//
// Uses the Playwright that the browser checkout installs as a dev dependency;
// CHROMIUM names another browser executable if Playwright's own is missing.
//
// The accessibility audit needs axe-core, which this repository does not
// depend on. Install the pinned version into a new folder and point
// AXE_CORE_PATH at the file:
//   AXE_DIR=$(mktemp -d /tmp/axe.XXXXXX)
//   npm install --prefix "$AXE_DIR" axe-core@4.11.0
//   export AXE_CORE_PATH="$AXE_DIR/node_modules/axe-core/axe.min.js"
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const require = createRequire(new URL('../../.upstream/package.json', import.meta.url));
const { chromium } = require('@playwright/test');

const base = process.argv[2] ?? 'http://localhost:4173/portolan-browser-it/';
const root = fileURLToPath(new URL('../fixtures/geocoding/', import.meta.url));
const axePath = process.env.AXE_CORE_PATH;
if (!axePath) {
  console.error('AXE_CORE_PATH is not set; see the header of this script for the install command.');
  process.exit(2);
}
const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };

// A static file server over the fixtures. `ranges` records the Range header of
// every request, so the check can tell whether the widget probed a file.
const ranges = [];
const server = createServer(async (req, res) => {
  const cors = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Range',
    'Access-Control-Expose-Headers': 'Content-Range, Content-Length, Accept-Ranges',
  };
  try {
    const url = new URL(req.url, 'http://localhost');
    ranges.push({ path: url.pathname, range: req.headers.range ?? null });
    if (req.method === 'OPTIONS') {
      res.writeHead(204, cors).end();
      return;
    }
    const file = path.join(root, decodeURIComponent(url.pathname));
    if (!file.startsWith(root) || !(await stat(file)).isFile()) throw new Error('not a file');
    const body = await readFile(file);
    const type = file.endsWith('.json') ? 'application/json' : 'application/octet-stream';
    const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '');
    if (match) {
      const start = match[1] === '' ? Math.max(body.length - Number(match[2]), 0) : Number(match[1]);
      const end = match[1] === '' || match[2] === '' ? body.length - 1 : Math.min(Number(match[2]), body.length - 1);
      res.writeHead(206, { ...cors, 'Content-Type': type, 'Accept-Ranges': 'bytes',
        'Content-Range': `bytes ${start}-${end}/${body.length}`, 'Content-Length': end - start + 1 });
      res.end(req.method === 'HEAD' ? undefined : body.subarray(start, end + 1));
    } else {
      res.writeHead(200, { ...cors, 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Length': body.length });
      res.end(req.method === 'HEAD' ? undefined : body);
    }
  } catch {
    res.writeHead(404, cors).end('not found');
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
// The browser forms a URL for a plain-http host as external/http:/<authority>/...;
// without the "http:" segment it assumes https.
const collectionPage = (name) => `${base}#/external/http:/127.0.0.1:${port}/data/${name}/collection.json`;

const browser = await chromium.launch({
  ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}),
  // The panel draws a MapLibre map; a headless browser needs software WebGL.
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});

// Opens a page that counts what the widget does wrong. The browser's own 404
// resource errors and its ParquetViewer message about the same files are not
// the widget's, so they are left out. So is Chrome's "unload is not allowed"
// notice, which MapLibre's own unload listener raises as soon as any map exists.
const open = async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const seen = { errors: [], chunks: [] };
  page.on('pageerror', (error) => seen.errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    const text = message.text();
    if (/Failed to load resource/.test(text) || /^ParquetViewer/.test(text)
      || /^Permissions policy violation: unload/.test(text)) return;
    seen.errors.push(`console: ${text}`);
  });
  page.on('request', (request) => {
    if (WIDGET_CHUNK.test(request.url())) seen.chunks.push(request.url());
  });
  return { page, seen };
};

// The widget's lazy chunk, as the build names it.
const WIDGET_CHUNK = /\/AddressSearch-[^/]*\.js/;

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const audit = async (page, label) => {
  const { violations, passes } = await page.evaluate(async (tags) => {
    const result = await window.axe.run(document.querySelector('section.address-search'),
      { runOnly: { type: 'tag', values: tags } });
    return {
      violations: result.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length} nodes)`),
      passes: result.passes.length,
    };
  }, AXE_TAGS);
  // An audit that checked nothing must not pass.
  check(passes > 0, `axe, ${label}: no rule ran on the panel`);
  for (const violation of violations) failures.push(`axe, ${label}: ${violation}`);
};

try {
  // 1. A collection of the address index: the whole keyboard flow.
  {
    const { page, seen } = await open();
    await page.goto(collectionPage('indirizzi-index'));
    const panel = page.locator('section.address-search');
    await panel.waitFor({ timeout: 30000 });
    const input = panel.getByRole('combobox');
    await input.waitFor({ timeout: 30000 });
    check(await input.getAttribute('aria-expanded') === 'false', 'the combobox does not start collapsed (aria-expanded is not false)');
    check(await input.getAttribute('aria-controls') !== null, 'the combobox has no aria-controls');
    check(await panel.getByRole('heading', { name: /indirizzo|address/i }).count() === 1, 'the panel has no heading');

    await page.addScriptTag({ path: axePath });
    await audit(page, 'panel before a search');

    await input.click();
    await input.pressSequentially('Vacone, via san giovanni 1', { delay: 30 });
    const options = panel.getByRole('option');
    await options.first().waitFor({ timeout: 30000 });
    check(await input.getAttribute('aria-expanded') === 'true', 'the list is open but aria-expanded is not true');
    check((await options.first().innerText()) === 'VIA SAN GIOVANNI 1, Vacone',
      `the first option is "${await options.first().innerText()}"`);
    await audit(page, 'panel with the list open');

    // Enter with nothing highlighted does nothing.
    await input.press('Enter');
    check(await panel.locator('.address-search-result strong').count() === 0, 'Enter with no highlighted option picked a result');
    await input.press('ArrowDown');
    const active = await input.getAttribute('aria-activedescendant');
    check(active && await page.locator(`#${active}`).getAttribute('aria-selected') === 'true',
      'ArrowDown did not set aria-activedescendant on a selected option');
    await input.press('Enter');
    const line = panel.locator('.address-search-result strong');
    await line.waitFor({ timeout: 30000 });
    check((await line.innerText()).includes('VIA SAN GIOVANNI 1'), `the result line says "${await line.innerText()}"`);
    check((await input.inputValue()).includes('VIA SAN GIOVANNI 1'), `the input holds "${await input.inputValue()}"`);
    check(await input.getAttribute('aria-expanded') === 'false', 'the list stays open after Enter');
    check((await panel.locator('.address-search-result').innerText()).includes('ISTAT'), 'the result line has no ISTAT code');
    await audit(page, 'panel with a result');

    // The counterpart of check 2: with the extension, the chunk is requested
    // and the probe happens, so check 2's "none" cannot pass for lack of a match.
    check(seen.chunks.length > 0, 'a collection with the extension did not request the widget chunk');
    check(ranges.some((entry) => entry.range === 'bytes=0-3'),
      'a collection with the extension was never probed with Range: bytes=0-3');
    check(seen.errors.length === 0, `errors from the widget: ${seen.errors.join(' | ')}`);
    await page.close();
  }

  // 2. Review focus 4: a collection whose stac_extensions are emptied loads
  // none of the widget. The browser's own ParquetViewer still reads the
  // Parquet files, so the check looks for the widget's chunk, its panel and
  // its probe (Range: bytes=0-3), not for any .parquet request.
  {
    const { page, seen } = await open();
    await page.route('**/data/gazetteer/collection.json', async (route) => {
      const response = await route.fetch();
      const collection = await response.json();
      collection.stac_extensions = [];
      await route.fulfill({ response, json: collection });
    });
    ranges.length = 0;
    await page.goto(collectionPage('gazetteer'));
    await page.waitForSelector('#stac-browser h2', { timeout: 30000 });
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    check(seen.chunks.length === 0, `a collection without the extensions requested the widget chunk: ${seen.chunks}`);
    check(await page.locator('section.address-search').count() === 0, 'a collection without the extensions shows the panel');
    const probes = ranges.filter((entry) => entry.range === 'bytes=0-3');
    check(probes.length === 0, `a collection without the extensions was probed: ${JSON.stringify(probes)}`);
    check(seen.errors.length === 0, `errors from the widget: ${seen.errors.join(' | ')}`);
    await page.close();
  }

  // 3. Review focus 2: the asset requests answer 404. The panel says why, the
  // widget raises at most one error, and the rest of the page still renders.
  {
    const { page, seen } = await open();
    await page.route('**/*.parquet', (route) => route.fulfill({
      status: 404, headers: { 'Access-Control-Allow-Origin': '*' }, body: 'not found' }));
    await page.goto(collectionPage('indirizzi-index'));
    const panel = page.locator('section.address-search');
    await panel.waitFor({ timeout: 30000 });
    const message = panel.locator('.address-search-unsupported');
    await message.waitFor({ timeout: 30000 });
    const text = await message.innerText();
    check(/impossibile leggere|cannot be read/i.test(text), `the 404 panel says "${text}"`);
    await page.waitForTimeout(1500);
    check(seen.errors.length <= 1, `${seen.errors.length} widget errors on 404: ${seen.errors.join(' | ')}`);
    check(await page.locator('#stac-browser h2').count() > 0, 'the page stopped rendering after the 404');
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}

if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log('address search checks passed');
