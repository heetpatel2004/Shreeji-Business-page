// tests/browser-qa.mjs
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const ROOT = process.cwd();
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const MIME = { '.html': 'text/html; charset=utf-8', '.xml': 'application/xml', '.txt': 'text/plain', '.webp': 'image/webp' };

function startStaticServer() {
  const server = http.createServer((req, res) => {
    const cleanUrl = (req.url || '/').split('?')[0];
    const rel = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
    const target = path.resolve(ROOT, rel);
    if (!target.startsWith(ROOT + path.sep) || !fs.existsSync(target) || !fs.statSync(target).isFile()) {
      res.writeHead(404).end('Not found');
      return;
    }
    const ext = path.extname(target);
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(target).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

async function createCdpClient(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });
  let id = 0;
  const pending = new Map();
  const events = [];
  ws.addEventListener('message', (msg) => {
    const data = JSON.parse(msg.data);
    if (data.id && pending.has(data.id)) {
      const { resolve, reject } = pending.get(data.id);
      pending.delete(data.id);
      if (data.error) reject(new Error(data.error.message));
      else resolve(data.result);
    } else if (data.method) {
      events.push(data);
    }
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const reqId = ++id;
    pending.set(reqId, { resolve, reject });
    ws.send(JSON.stringify({ id: reqId, method, params }));
  });
  return { send, events, close: () => ws.close() };
}

async function run() {
  const server = await startStaticServer();
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}/`;
  const userDataDir = fs.mkdtempSync(path.join(ROOT, '.chrome-qa-'));
  const debugPort = 9333;

  const chrome = spawn(CHROME_PATH, [
    '--headless=new',
    `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${userDataDir}`,
    '--no-first-run',
    '--disable-gpu',
    'about:blank'
  ], { stdio: 'ignore' });
  const chromeExit = new Promise((resolve) => chrome.once('exit', resolve));

  let cdp;
  try {
    let target;
    for (let i = 0; i < 30; i++) {
      try {
        const list = await fetch(`http://127.0.0.1:${debugPort}/json/list`).then((r) => r.json());
        target = list.find((t) => t.type === 'page');
        if (target) break;
      } catch {}
      await new Promise((r) => setTimeout(r, 150));
    }
    assert.ok(target, 'Headless Chrome CDP target did not start');
    cdp = await createCdpClient(target.webSocketDebuggerUrl);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Page.navigate', { url: baseUrl });
    await new Promise((r) => setTimeout(r, 800));

    const evalJs = async (expression) => {
      const res = await cdp.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (res.exceptionDetails) {
        throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text);
      }
      return res.result.value;
    };

    const assertNoConsoleErrors = () => {
      const consoleErrors = cdp.events.filter(
        (e) => (e.method === 'Runtime.exceptionThrown') || (e.method === 'Runtime.consoleAPICalled' && e.params?.type === 'error')
      );
      assert.equal(consoleErrors.length, 0, `Console errors detected: ${JSON.stringify(consoleErrors)}`);
    };
    assertNoConsoleErrors();

    const desktopOverflow = await evalJs('document.documentElement.scrollWidth <= window.innerWidth');
    assert.equal(desktopOverflow, true, 'Desktop 1440px horizontal overflow detected');

    // Verify sequential vertical order of all 8 top-level bands
    const tops = await evalJs(`['site-nav','hero','about','why','how-we-work','leadership','contact','site-footer'].map((id) => {
      const el = document.getElementById(id);
      return el ? el.getBoundingClientRect().top + window.scrollY : -1;
    })`);
    assert.ok(tops.every((t) => t >= 0), `Missing expected section ID: ${JSON.stringify(tops)}`);
    for (let i = 1; i < tops.length; i++) {
      assert.ok(tops[i] > tops[i - 1], `Section order broken at index ${i}: ${JSON.stringify(tops)}`);
    }

    // Verify 5 leadership cards balanced geometry (1 full-width lead + 4 partner cards in one desktop row)
    const leadershipCheck = await evalJs(`(() => {
      const cards = [...document.querySelectorAll('#leadership .leader-card')];
      const rects = cards.map((c) => c.getBoundingClientRect());
      return {
        count: cards.length,
        leadWidth: rects[0]?.width,
        gridWidth: document.querySelector('.leadership-grid').getBoundingClientRect().width,
        partnerTops: rects.slice(1).map((r) => Math.round(r.top))
      };
    })()`);
    assert.equal(leadershipCheck.count, 5, 'Expected 5 leadership cards');
    assert.ok(Math.abs(leadershipCheck.leadWidth - leadershipCheck.gridWidth) < 2, 'Lead card should span full grid width');
    assert.equal(new Set(leadershipCheck.partnerTops).size, 1, 'Expected 4 partner cards aligned on one row on 1440px desktop');

    // Verify fine-pointer mouse tilt on hero stage
    const stageRect = await evalJs(`(() => {
      const r = document.querySelector('.hero-stage').getBoundingClientRect();
      return { x: r.left + r.width * 0.85, y: r.top + r.height * 0.25 };
    })()`);
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: stageRect.x, y: stageRect.y });
    const tiltVal = await evalJs(`document.querySelector('.beam-tilt').style.getPropertyValue('--tilt-y')`);
    assert.ok(parseFloat(tiltVal) !== 0, `Expected non-zero --tilt-y on hover, got "${tiltVal}"`);

    // Verify initial scroll state and scroll-driven --p and 34% / 67% step transitions in #how-we-work
    const initialScrollState = await evalJs(`({
      p: parseFloat(getComputedStyle(document.querySelector('.plank-stage')).getPropertyValue('--p')),
      progress: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--scroll-progress')),
      isScrolled: document.getElementById('site-nav').classList.contains('is-scrolled')
    })`);
    assert.equal(initialScrollState.p, 0, `Expected initial --p to be 0, got ${initialScrollState.p}`);
    assert.equal(initialScrollState.progress, 0, `Expected initial --scroll-progress to be 0, got ${initialScrollState.progress}`);
    assert.equal(initialScrollState.isScrolled, false, 'Expected #site-nav not to have .is-scrolled at top');

    const scrollCheck = await evalJs(`(() => {
      const sec = document.getElementById('how-we-work');
      const top = sec.offsetTop;
      const range = sec.offsetHeight - window.innerHeight;
      const readState = (ratio) => {
        window.scrollTo({ top: top + range * ratio, behavior: 'instant' });
        window.dispatchEvent(new Event('scroll'));
        return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => {
          const p = parseFloat(getComputedStyle(document.querySelector('.plank-stage')).getPropertyValue('--p'));
          const active = document.querySelector('.process-step.is-active')?.getAttribute('data-step');
          const progress = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--scroll-progress'));
          const isScrolled = document.getElementById('site-nav').classList.contains('is-scrolled');
          r({ p, active, progress, isScrolled });
        })));
      };
      return readState(0.1).then(async (a) => [a, await readState(0.5), await readState(0.85)]);
    })()`);

    assert.ok(scrollCheck[0].p < 0.34 && scrollCheck[0].active === '0', `Early scroll failed: ${JSON.stringify(scrollCheck[0])}`);
    assert.ok(scrollCheck[0].progress > 0 && scrollCheck[0].isScrolled === true, `Scrolled nav/progress failed: ${JSON.stringify(scrollCheck[0])}`);
    assert.ok(scrollCheck[1].p >= 0.34 && scrollCheck[1].active === '1', `Mid scroll failed: ${JSON.stringify(scrollCheck[1])}`);
    assert.ok(scrollCheck[2].p >= 0.67 && scrollCheck[2].active === '2', `Late scroll failed: ${JSON.stringify(scrollCheck[2])}`);

    // Verify 360px mobile layout
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 360, height: 800, deviceScaleFactor: 2, mobile: true });
    await new Promise((r) => setTimeout(r, 300));
    const mobileOverflow = await evalJs('document.documentElement.scrollWidth <= window.innerWidth');
    assert.equal(mobileOverflow, true, 'Mobile 360px horizontal overflow detected');

    // Verify reduced-motion and no-JS visibility
    await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    const animState = await evalJs(`getComputedStyle(document.querySelector('.beam')).animationName`);
    assert.equal(animState, 'none', 'Beam animation should disable under reduced motion');

    await cdp.send('Emulation.setScriptExecutionDisabled', { value: true });
    await cdp.send('Page.reload', { ignoreCache: true });
    await new Promise((r) => setTimeout(r, 500));
    await cdp.send('Emulation.setScriptExecutionDisabled', { value: false });
    const noJsState = await evalJs(`({
      hasJsClass: document.documentElement.classList.contains('js'),
      aboutOpacity: getComputedStyle(document.getElementById('about-title')).opacity,
      leaderOpacity: getComputedStyle(document.getElementById('leadership-title')).opacity
    })`);
    assert.equal(noJsState.hasJsClass, false, 'js class should not exist when scripts are disabled');
    assert.equal(noJsState.aboutOpacity, '1', 'About content must remain visible with JavaScript disabled');
    assert.equal(noJsState.leaderOpacity, '1', 'Leadership content must remain visible with JavaScript disabled');

    assertNoConsoleErrors();
    console.log('ALL BROWSER QA CHECKS PASSED');
  } finally {
    if (cdp) {
      try {
        await cdp.send('Browser.close');
      } catch {}
      cdp.close();
    }
    if (chrome.exitCode === null) chrome.kill();
    await Promise.race([chromeExit, new Promise((r) => setTimeout(r, 3000))]);
    await new Promise((r) => server.close(r));
    await fs.promises.rm(userDataDir, { recursive: true, force: true, maxRetries: 20, retryDelay: 100 });
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
