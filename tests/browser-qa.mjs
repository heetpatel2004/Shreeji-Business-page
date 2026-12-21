// tests/browser-qa.mjs
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const ROOT = process.cwd();
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const MIME = { '.html': 'text/html; charset=utf-8', '.xml': 'application/xml', '.txt': 'text/plain', '.webp': 'image/webp', '.jpeg': 'image/jpeg', '.jpg': 'image/jpeg', '.png': 'image/png' };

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

    const scrollPaddingTop = await evalJs('parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)');
    assert.ok(scrollPaddingTop >= 72, `Expected scroll-padding-top to clear 68px sticky header, got ${scrollPaddingTop}px`);

    // Verify sequential vertical order of all 10 top-level bands
    const tops = await evalJs(`['site-nav','hero','about','why','how-we-work','leadership','branches','faq','contact','site-footer'].map((id) => {
      const el = document.getElementById(id);
      return el ? el.getBoundingClientRect().top + window.scrollY : -1;
    })`);
    assert.ok(tops.every((t) => t >= 0), `Missing expected section ID: ${JSON.stringify(tops)}`);
    for (let i = 1; i < tops.length; i++) {
      assert.ok(tops[i] > tops[i - 1], `Section order broken at index ${i}: ${JSON.stringify(tops)}`);
    }

    // Verify 4 branch cards 2x2 geometry on desktop
    const branchesCheck = await evalJs(`(() => {
      const cards = [...document.querySelectorAll('#branches .branch-card')];
      const rects = cards.map((c) => c.getBoundingClientRect());
      return {
        count: cards.length,
        row1Tops: rects.slice(0, 2).map((r) => Math.round(r.top)),
        row2Tops: rects.slice(2, 4).map((r) => Math.round(r.top))
      };
    })()`);
    assert.equal(branchesCheck.count, 4, 'Expected 4 branch cards');
    assert.equal(new Set(branchesCheck.row1Tops).size, 1, 'Expected first 2 branch cards on row 1');
    assert.equal(new Set(branchesCheck.row2Tops).size, 1, 'Expected last 2 branch cards on row 2');

    // Verify 5 leadership cards 2-tier geometry (centered Founder above 2x2 Next Generation grid)
    const leadershipCheck = await evalJs(`(() => {
      const cards = [...document.querySelectorAll('#leadership .leader-card')];
      const rects = cards.map((c) => c.getBoundingClientRect());
      const gridRect = document.querySelector('.leadership-grid').getBoundingClientRect();
      return {
        count: cards.length,
        leadWidth: rects[0]?.width,
        leadCenterX: rects[0] ? rects[0].left + rects[0].width / 2 : 0,
        gridWidth: gridRect.width,
        gridCenterX: gridRect.left + gridRect.width / 2,
        leadBottom: Math.round(rects[0]?.bottom || 0),
        row1Tops: rects.slice(1, 3).map((r) => Math.round(r.top)),
        row1Bottom: Math.round(rects[1]?.bottom || 0),
        row2Tops: rects.slice(3, 5).map((r) => Math.round(r.top))
      };
    })()`);
    assert.equal(leadershipCheck.count, 5, 'Expected 5 leadership cards');
    assert.ok(leadershipCheck.leadWidth < leadershipCheck.gridWidth, 'Founder card should be compact centered card');
    assert.ok(Math.abs(leadershipCheck.leadCenterX - leadershipCheck.gridCenterX) < 4, 'Founder card should be centered above grid');
    assert.equal(new Set(leadershipCheck.row1Tops).size, 1, 'Expected first 2 Next Generation cards aligned on row 1');
    assert.equal(new Set(leadershipCheck.row2Tops).size, 1, 'Expected last 2 Next Generation cards aligned on row 2');
    assert.ok(leadershipCheck.row1Tops[0] > leadershipCheck.leadBottom, 'Next Generation row 1 must appear below Founder card');
    assert.ok(leadershipCheck.row2Tops[0] > leadershipCheck.row1Bottom, 'Next Generation row 2 must appear below row 1');

    // Verify fine-pointer mouse tilt on hero stage
    const stageRect = await evalJs(`(() => {
      const r = document.querySelector('.hero-stage').getBoundingClientRect();
      return { x: r.left + r.width * 0.85, y: r.top + r.height * 0.25 };
    })()`);
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: stageRect.x, y: stageRect.y });
    const tiltVal = await evalJs(`document.querySelector('.hero-showcase').style.getPropertyValue('--tilt-y')`);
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

    // Verify hero scroll parallax (--hero-p), active nav link tracking, and staggered card reveal
    const scrollFxCheck = await evalJs(`(() => {
      const hero = document.getElementById('hero');
      const about = document.getElementById('about');
      window.scrollTo({ top: Math.round(hero.offsetHeight * 0.6), behavior: 'instant' });
      window.dispatchEvent(new Event('scroll'));
      return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => {
        const heroP = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hero-p'));
        window.scrollTo({ top: about.offsetTop + 120, behavior: 'instant' });
        window.dispatchEvent(new Event('scroll'));
        setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(() => {
          const aboutVisible = document.querySelector('#about .about-grid.reveal').classList.contains('is-visible');
          const activeNav = document.querySelector('.nav-links a.is-active')?.getAttribute('href');
          const whyCardDelay = getComputedStyle(document.querySelectorAll('#why .why-card')[2]).transitionDelay;
          r({ heroP, aboutVisible, activeNav, whyCardDelay });
        })), 50);
      })));
    })()`);
    assert.ok(scrollFxCheck.heroP > 0 && scrollFxCheck.heroP <= 1, `Expected --hero-p in (0, 1], got ${scrollFxCheck.heroP}`);
    assert.equal(scrollFxCheck.aboutVisible, true, 'Expected #about .about-grid.reveal to receive .is-visible on scroll');
    assert.equal(scrollFxCheck.activeNav, '#about', `Expected #about nav link to be active, got ${scrollFxCheck.activeNav}`);
    assert.ok(parseFloat(scrollFxCheck.whyCardDelay) > 0, `Expected staggered transition-delay on 3rd why-card, got "${scrollFxCheck.whyCardDelay}"`);

    // Verify scroll top/bottom toggle button flips cleanly at bottom and top
    const scrollFabCheck = await evalJs(`(() => {
      const btn = document.getElementById('scroll-toggle');
      const maxY = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({ top: 0, behavior: 'instant' });
      window.dispatchEvent(new Event('scroll'));
      return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => {
        const atTopUp = btn.classList.contains('is-up');
        const topLabel = btn.getAttribute('aria-label');
        window.scrollTo({ top: maxY, behavior: 'instant' });
        window.dispatchEvent(new Event('scroll'));
        requestAnimationFrame(() => requestAnimationFrame(() => {
          const atBottomUp = btn.classList.contains('is-up');
          const bottomLabel = btn.getAttribute('aria-label');
          r({ atTopUp, topLabel, atBottomUp, bottomLabel });
        }));
      })));
    })()`);
    assert.equal(scrollFabCheck.atTopUp, false, 'Scroll button should point down at top');
    assert.equal(scrollFabCheck.topLabel, 'Scroll to bottom');
    assert.equal(scrollFabCheck.atBottomUp, true, 'Scroll button should point up at bottom');
    assert.equal(scrollFabCheck.bottomLabel, 'Scroll to top');

    const founderImgCheck = await evalJs(`(() => {
      const img = document.querySelector('#leadership .leader-card--lead img');
      if (!img) return null;
      img.scrollIntoView({ behavior: 'instant', block: 'center' });
      return new Promise((r) => {
        const done = () => r({ src: img.getAttribute('src'), complete: img.complete, naturalWidth: img.naturalWidth });
        if (img.complete && img.naturalWidth > 0) return done();
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
        setTimeout(done, 2000);
      });
    })()`);
    assert.ok(founderImgCheck && founderImgCheck.complete && founderImgCheck.naturalWidth > 0, `Expected founder image to load, got ${JSON.stringify(founderImgCheck)}`);

    // Verify 360px mobile layout and 360x640 #how-we-work sticky fold fit
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 360, height: 800, deviceScaleFactor: 2, mobile: true });
    await new Promise((r) => setTimeout(r, 300));
    const mobileOverflow = await evalJs('document.documentElement.scrollWidth <= window.innerWidth');
    assert.equal(mobileOverflow, true, 'Mobile 360px horizontal overflow detected');

    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 360, height: 640, deviceScaleFactor: 2, mobile: true });
    await new Promise((r) => setTimeout(r, 250));
    const shortMobileOverflow = await evalJs('document.documentElement.scrollWidth <= window.innerWidth');
    assert.equal(shortMobileOverflow, true, 'Mobile 360x640 horizontal overflow detected');

    const stickyFitCheck = await evalJs(`(() => {
      const sec = document.getElementById('how-we-work');
      const top = sec.offsetTop;
      const range = sec.offsetHeight - window.innerHeight;
      window.scrollTo({ top: top + range * 0.5, behavior: 'instant' });
      window.dispatchEvent(new Event('scroll'));
      return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => {
        const sticky = document.querySelector('.planks-sticky').getBoundingClientRect();
        const stage = document.querySelector('.plank-stage').getBoundingClientRect();
        const steps = [...document.querySelectorAll('.process-step')].map((el) => {
          const rect = el.getBoundingClientRect();
          return { step: el.getAttribute('data-step'), top: rect.top, bottom: rect.bottom };
        });
        r({
          sticky: { top: sticky.top, bottom: sticky.bottom },
          stage: { top: stage.top, bottom: stage.bottom },
          steps
        });
      })));
    })()`);
    assert.ok(stickyFitCheck.sticky.top >= 67 && stickyFitCheck.sticky.bottom <= 640, `Expected .planks-sticky to fit inside 360x640 viewport below header, got ${JSON.stringify(stickyFitCheck.sticky)}`);
    assert.ok(stickyFitCheck.stage.top >= 68 && stickyFitCheck.stage.bottom <= 640, `Expected .plank-stage to fit inside 360x640 viewport below header, got ${JSON.stringify(stickyFitCheck.stage)}`);
    assert.equal(stickyFitCheck.steps.length, 3, 'Expected 3 .process-step elements');
    for (const s of stickyFitCheck.steps) {
      assert.ok(s.top >= 68 && s.bottom <= 640, `Expected .process-step ${s.step} to fit inside 360x640 viewport below header, got ${JSON.stringify(s)}`);
    }

    // Verify FAQ native accordion toggles open on click
    const faqCheck = await evalJs(`(() => {
      const first = document.querySelector('#faq .faq-item');
      const wasOpen = first.open;
      first.querySelector('summary').click();
      const isOpenAfter = first.open;
      first.open = wasOpen;
      return { wasOpen, isOpenAfter };
    })()`);
    assert.equal(faqCheck.isOpenAfter, !faqCheck.wasOpen, 'FAQ accordion should toggle open/closed on click');

    // Verify light theme stays Pure White (#FFFFFF) even when OS dark mode is emulated
    await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
    await new Promise((r) => setTimeout(r, 150));
    const lightLockState = await evalJs(`({
      bgToken: getComputedStyle(document.documentElement).getPropertyValue('--bg').trim().toUpperCase(),
      bodyBg: getComputedStyle(document.body).backgroundColor
    })`);
    assert.equal(lightLockState.bgToken, '#FFFFFF', `Expected light --bg token #FFFFFF, got ${lightLockState.bgToken}`);
    assert.equal(lightLockState.bodyBg, 'rgb(255, 255, 255)', `Expected light body background rgb(255, 255, 255), got ${lightLockState.bodyBg}`);
    assertNoConsoleErrors();

    // Verify prefers-reduced-motion: reduce reload, immediate reveal visibility, static --p, and suppressed tilt
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await cdp.send('Page.reload', { ignoreCache: true });
    await new Promise((r) => setTimeout(r, 600));
    const reducedStageRect = await evalJs(`(() => {
      const r = document.querySelector('.hero-stage').getBoundingClientRect();
      return { x: r.left + r.width * 0.85, y: r.top + r.height * 0.25 };
    })()`);
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: reducedStageRect.x, y: reducedStageRect.y });
    const reducedMotionState = await evalJs(`(() => {
      const sec = document.getElementById('how-we-work');
      const top = sec.offsetTop;
      const range = sec.offsetHeight - window.innerHeight;
      window.scrollTo({ top: top + range * 0.8, behavior: 'instant' });
      window.dispatchEvent(new Event('scroll'));
      return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => {
        const aboutGrid = document.querySelector('.about-grid.reveal');
        const plankStage = document.querySelector('.plank-stage');
        const showcase = document.querySelector('.hero-showcase');
        r({
          showcaseAnim: getComputedStyle(showcase).animationName,
          aboutHasVisible: aboutGrid.classList.contains('is-visible'),
          aboutOpacity: getComputedStyle(aboutGrid).opacity,
          pComputed: getComputedStyle(plankStage).getPropertyValue('--p').trim(),
          pInline: plankStage.style.getPropertyValue('--p'),
          tiltYInline: showcase.style.getPropertyValue('--tilt-y'),
          tiltYComputed: getComputedStyle(showcase).getPropertyValue('--tilt-y').trim()
        });
      })));
    })()`);
    assert.equal(reducedMotionState.showcaseAnim, 'none', 'Hero showcase float animation should disable under reduced motion');
    assert.equal(reducedMotionState.aboutHasVisible, true, '.about-grid.reveal should receive .is-visible immediately under reduced motion');
    assert.equal(reducedMotionState.aboutOpacity, '1', '.about-grid.reveal opacity should be 1 immediately under reduced motion');
    assert.equal(reducedMotionState.pComputed, '0.45', `--p should remain 0.45 on scroll under reduced motion, got ${reducedMotionState.pComputed}`);
    assert.equal(reducedMotionState.pInline, '', `--p inline style should not be set under reduced motion, got "${reducedMotionState.pInline}"`);
    assert.equal(reducedMotionState.tiltYInline, '', `--tilt-y inline style should remain empty on hover under reduced motion, got "${reducedMotionState.tiltYInline}"`);
    assert.ok(reducedMotionState.tiltYComputed === '' || reducedMotionState.tiltYComputed === '0deg', `--tilt-y computed value should remain 0deg on hover under reduced motion, got "${reducedMotionState.tiltYComputed}"`);

    // Verify no-JS visibility
    await cdp.send('Emulation.setEmulatedMedia', { features: [] });
    await cdp.send('Emulation.setScriptExecutionDisabled', { value: true });
    await cdp.send('Page.reload', { ignoreCache: true });
    await new Promise((r) => setTimeout(r, 500));
    await cdp.send('Emulation.setScriptExecutionDisabled', { value: false });
    const noJsState = await evalJs(`({
      hasJsClass: document.documentElement.classList.contains('js'),
      aboutRevealOpacity: getComputedStyle(document.querySelector('.about-grid.reveal')).opacity,
      leaderRevealOpacity: getComputedStyle(document.querySelector('#leadership .leader-card.reveal')).opacity,
      aboutOpacity: getComputedStyle(document.getElementById('about-title')).opacity,
      leaderOpacity: getComputedStyle(document.getElementById('leadership-title')).opacity
    })`);
    assert.equal(noJsState.hasJsClass, false, 'js class should not exist when scripts are disabled');
    assert.equal(noJsState.aboutRevealOpacity, '1', '.about-grid.reveal must remain visible with JavaScript disabled');
    assert.equal(noJsState.leaderRevealOpacity, '1', '#leadership .leader-card.reveal must remain visible with JavaScript disabled');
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
    server.closeAllConnections?.();
    await new Promise((r) => server.close(r));
    await fs.promises.rm(userDataDir, { recursive: true, force: true, maxRetries: 20, retryDelay: 100 });
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
