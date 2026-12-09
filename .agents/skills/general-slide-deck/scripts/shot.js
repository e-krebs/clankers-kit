#!/usr/bin/env node
// Headless captures and measured verify for a self-contained HTML deck.
//
//   node shot.js <deck.html> 3:1 22:-1        one PNG per slide:step (1-based slide, step -1 = final state)
//   node shot.js <deck.html> all              every slide, final state
//   node shot.js <deck.html> --verify         per-slide overflow / spill / cram report, exit 1 on a finding
//
// Options: --out <dir> (default: ./shots next to the deck)  --size 1440x900 (16:10 MacBook; 1440x810 for 16:9)
// Env: SHOT_CHROME (Chrome binary), SHOT_PUPPETEER (path to a puppeteer-core install).
//
// The deck must expose window.go(index, step) with step -1 = final state; without it the script
// falls back to the URL hash plus ArrowRight presses. Verify assumes each slide's content sits in
// one padded `.inner` frame and checks `pre, img, .card` for horizontal spills: adapt SELECTORS.

const fs = require('fs');
const os = require('os');
const path = require('path');

const SELECTORS = { slide: '.slide', active: '.slide.active', inner: '.inner', spill: 'pre,img,.card' };
const SETTLE_MS = 1500;

const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(name); return i < 0 ? dflt : args.splice(i, 2)[1]; };
const outDir = opt('--out', null);
const [w, h] = opt('--size', '1440x900').split('x').map(Number);
const verify = args.includes('--verify');
const deckArg = args.find(a => a.endsWith('.html'));
if (!deckArg) { console.error('usage: shot.js <deck.html> [--out dir] [--size WxH] (--verify | all | N:step ...)'); process.exit(2); }
const deck = path.resolve(deckArg);
const shots = args.filter(a => a !== deckArg && a !== '--verify');
const dir = outDir ? path.resolve(outDir) : path.join(path.dirname(deck), 'shots');

function loadPuppeteer() {
  const candidates = [process.env.SHOT_PUPPETEER, 'puppeteer-core', 'puppeteer'].filter(Boolean);
  const pluginRoot = path.join(os.homedir(), '.claude/plugins/cache/claude-plugins-official/chrome-devtools-mcp');
  if (fs.existsSync(pluginRoot)) {
    for (const v of fs.readdirSync(pluginRoot).sort().reverse()) candidates.push(path.join(pluginRoot, v, 'node_modules/puppeteer-core'));
  }
  for (const c of candidates) { try { return require(c); } catch { /* next */ } }
  throw new Error('puppeteer-core not found: npm i -D puppeteer-core, or set SHOT_PUPPETEER to an install');
}

function findChrome() {
  const candidates = [process.env.SHOT_CHROME,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].filter(Boolean);
  const hit = candidates.find(c => fs.existsSync(c));
  if (!hit) throw new Error('Chrome not found: set SHOT_CHROME to the binary');
  return hit;
}

async function goTo(page, index, step) {
  const hasGo = await page.evaluate(() => typeof window.go === 'function');
  if (hasGo) { await page.evaluate((i, s) => window.go(i, s), index, step); return; }
  await page.evaluate(i => { location.hash = '#' + (i + 1); }, index);
  await new Promise(r => setTimeout(r, 300));
  const presses = step < 0 ? 40 : step;
  for (let k = 0; k < presses; k++) await page.keyboard.press('ArrowRight');
}

async function verifySlides(page, count) {
  const bad = [];
  for (let k = 0; k < count; k++) {
    await goTo(page, k, -1);
    await new Promise(r => setTimeout(r, SETTLE_MS));
    const r = await page.evaluate(sel => {
      const s = document.querySelector(sel.active); if (!s) return { missing: true };
      const inner = s.querySelector(sel.inner) || s;
      const st = getComputedStyle(inner), pad = parseFloat(st.paddingTop) + parseFloat(st.paddingBottom);
      const vof = inner.scrollHeight - inner.clientHeight;
      // a frame sized to the slide (inset:0) never scrolls, so measure the laid-out children instead
      const rects = [...inner.children].map(e => e.getBoundingClientRect()).filter(r => r.height > 0);
      const content = rects.length ? Math.max(...rects.map(r => r.bottom)) - Math.min(...rects.map(r => r.top)) : 0;
      const fill = content / (inner.clientHeight - pad);
      const over = [...s.querySelectorAll(sel.spill)].map(e => e.scrollWidth - e.clientWidth).filter(x => x > 2);
      return { vof, fill: Math.round(fill * 100) / 100, over };
    }, SELECTORS);
    if (r.missing || r.vof > 3 || r.over.length || r.fill > 0.98) bad.push({ slide: k + 1, ...r });
  }
  return bad;
}

(async () => {
  const puppeteer = loadPuppeteer();
  fs.mkdirSync(dir, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: findChrome(), headless: true,
    userDataDir: path.join(os.tmpdir(), 'shot-js-profile'),
    args: [`--window-size=${w},${h}`, '--hide-scrollbars'],
  });
  const page = await browser.newPage();
  page.on('pageerror', e => console.error('PAGE ERROR:', e.message));
  page.on('console', m => { if (m.type() === 'error') console.error('CONSOLE:', m.text()); });
  await page.setViewport({ width: w, height: h });
  await page.goto('file://' + deck + '?v=' + Date.now() + '#1', { waitUntil: 'load' });
  await new Promise(r => setTimeout(r, 600));
  const count = await page.evaluate(sel => document.querySelectorAll(sel).length, SELECTORS.slide);

  let exitCode = 0;
  if (verify) {
    const bad = await verifySlides(page, count);
    console.log(bad.length ? JSON.stringify(bad, null, 1) : `clean (${count} slides at ${w}x${h})`);
    exitCode = bad.length ? 1 : 0;
  }
  const targets = shots.includes('all') ? Array.from({ length: count }, (_, i) => `${i + 1}:-1`) : shots;
  for (const t of targets) {
    const [n, st = '-1'] = t.split(':');
    await goTo(page, Number(n) - 1, Number(st));
    await new Promise(r => setTimeout(r, SETTLE_MS));
    const out = path.join(dir, `shot-${String(n).padStart(2, '0')}-${st}.png`);
    await page.screenshot({ path: out });
    console.log(out);
  }
  await browser.close();
  process.exit(exitCode);
})().catch(e => { console.error(e.message || e); process.exit(2); });
