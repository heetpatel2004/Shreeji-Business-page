# Shreeji Timber Mart Landing Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a single-file, zero-framework, high-performance static landing page (`index.html`) for Shreeji Timber Mart (Unad, Gujarat) following the exact 8-section sequential flow (`Header → Hero → About Us → Why Choose Us → How We Work → Our Leadership (5 members) → Contact Us → Footer`) that turns mobile and desktop visitors into direct phone and WhatsApp quote requests.

**Architecture:** Single self-contained HTML5 document (`index.html`) with inline `<style>` and inline `<script>`, Google Fonts (`Archivo` and `Instrument Sans` with system fallbacks), light/dark theming via `prefers-color-scheme`, pure-CSS 3D geometry and wood grain textures, one `IntersectionObserver`, and one `requestAnimationFrame`-coalesced passive scroll listener driving navigation state, top progress bar scale, and `--p` (`0..1`) for the `230vh` pinned plank stack. A zero-dependency Node 22 (`node:test`) + headless Chrome CDP verification harness lives in `tests/` for TDD and QA without introducing any build step or shipping runtime dependencies.

**Tech Stack:** Semantic HTML5, CSS Custom Properties, CSS Grid & Flexbox, CSS 3D Transforms (`perspective`, `preserve-3d`, `rotateX/Y/Z`, `translateZ`), Vanilla ES6 JavaScript (`IntersectionObserver`, passive `scroll`), Google Fonts (`Archivo`, `Instrument Sans`), Node 22 `node:test` + Chrome DevTools Protocol (dev/QA only).

**Spec:** [`PRD.md`](../../../PRD.md), [`TRD.md`](../../../TRD.md), [`MICROPHASES.md`](../../../MICROPHASES.md)

## Global Constraints

- **Exact Sequential Section Order:**
  1. Header (`#site-nav`)
  2. Hero (`#hero`)
  3. About Us (`#about` — company story, yard highlights, species marquee, 4 timber species cards + plywood strip)
  4. Why Choose Us (`#why`)
  5. How We Work (`#how-we-work`)
  6. Our Leadership (`#leadership` — 5 leadership profiles: 1 featured lead + 4 partner cards)
  7. Contact Us (`#contact`)
  8. Footer (`#site-footer`)
- Single HTML file (`index.html`) with inline CSS and JavaScript; no framework, no build step, no backend (`TRD.md` §1).
- Single document request plus fonts (`Archivo` wide weights + `Instrument Sans`), keeping `index.html` lean (`<= 28 KB` raw test ceiling before fonts, under ~7 KB compressed) (`TRD.md` §2, §4).
- Animate only `transform` and `opacity`; use one passive scroll listener and `IntersectionObserver` (`TRD.md` §2, §4).
- 3D objects scale down via `@media` queries on mobile; mouse tilt runs only on hover/fine-pointer devices (`TRD.md` §4, `MICROPHASES.md` Phase 5).
- Light and dark themes via `prefers-color-scheme` using walnut dark, teak amber, forest green, and light ash with WCAG AA contrast (`PRD.md` §5, §7, `TRD.md` §5).
- Core content works without JavaScript; `prefers-reduced-motion: reduce` disables animations and tilt (`PRD.md` §5, §7, `TRD.md` §5).
- Responsive from `360px` to `1920px` with zero horizontal overflow (`PRD.md` §7).
- Visible focus outlines, semantic landmarks, and `aria-hidden="true"` on decorative elements (`TRD.md` §5).
- SEO: title and meta description include `"timber supplier Unad"`, Open Graph tags, `LocalBusiness` JSON-LD, Google Business Profile link, `sitemap.xml`, `robots.txt` (`TRD.md` §6).
- **Spec Reconciliation Notes:**
  - *Timber Materials inside About Us:* `PRD.md` §4 lists `"Neem, Babul, Mango, Saag, and Plywood"` while `MICROPHASES.md` Phase 7 specifies `"4 species cards"`. Task 7 renders 4 solid-timber species cards (**Saag (Teak)**, **Neem**, **Babul**, **Mango**) plus a full-width **Commercial & Marine Plywood** bar inside `#about`, preserving the user's exact 8-section sequence.
  - *5-Person Leadership Grid:* Task 10 renders 5 leadership cards (`1` full-width featured lead card + `4` equal partner cards in a `4-col` desktop / `2x2` tablet / `1-col` mobile grid) so there are zero orphan grid slots at any viewport size, using pure-CSS end-grain ring monogram avatars marked `data-placeholder="client"` until Phase 13 swaps real names, titles, and WebP portraits.

---

## Pre-Flight: Workspace & Client Discovery (Microphase 0)

Before starting Task 1 during implementation:

1. **Inspect Git State:** The working branch (`phase/P0.1-scaffold-tooling`) currently shows deleted scaffold files from an earlier commit (`880023e`) alongside modified `PRD.md`, `TRD.md`, and `MICROPHASES.md`. Decide whether to reset/branch cleanly from `main` or commit the updated spec docs before making Task 1 commits.
2. **Client Discovery Checklist (`PRD.md` §6 / `MICROPHASES.md` Phase 0):** Tasks 1–12 use clearly marked placeholder values (`data-placeholder="client"` and `.example` canonical origin) so development and testing can proceed immediately. Task 13 blocks launch until all items below are supplied by the client:
   - Real phone number (`tel:` link & JSON-LD)
   - Real WhatsApp number (`https://wa.me/...`)
   - Full Unad, Gujarat yard address + Google Maps / Google Business Profile URL
   - Final species list, available dimensions/thicknesses, years in business, delivery radius, company About Us details
   - Names, designations, short bios, and optional WebP portraits for the **5 company leaders**
   - Real yard/stock/delivery photos (converted to WebP, `< 150 KB` each) and brand logo

---

## File Structure & Responsibilities

| File | Shipped to Host? | Responsibility |
|---|---|---|
| `index.html` | Yes | Complete single-file landing page (semantic HTML5 in 8 sequential sections, inline `<style>`, inline `<script>`, SVG icons/favicon, Open Graph, `LocalBusiness` JSON-LD) |
| `robots.txt` | Yes | Search crawler instructions and sitemap pointer |
| `sitemap.xml` | Yes | XML sitemap for the landing page canonical URL |
| `assets/*.webp` | Yes (Phase 13) | Optional lazy-loaded WebP yard/stock/leadership photos (`< 150 KB` each) and brand logo |
| `tests/helpers.mjs` | No (dev/QA only) | Shared zero-dependency helpers reading `index.html`, `<style>`, `<script>`, and JSON-LD blocks |
| `tests/structure.test.mjs` | No (dev/QA only) | Node 22 `node:test` assertions enforcing tokens, sequential DOM order, markup, CSS transforms, JS thresholds, 5 leadership cards, accessibility, SEO, and byte budget |
| `tests/browser-qa.mjs` | No (dev/QA only) | Node 22 + local Chrome headless CDP runner verifying sequential layout (`360px`–`1920px`), scroll `--p` thresholds, tilt, 5-leader geometry, reduced motion, no-JS core content, and console cleanliness |

---

### Task 1: Foundation, Theme Tokens & Test Harness (Microphase 1)

**Files:**
- Create: `tests/helpers.mjs`
- Create: `tests/structure.test.mjs`
- Create: `index.html`

**Interfaces:**
- Consumes: Workspace root (`index.html`), Node 22.14.0 (`node:test`, `node:assert/strict`)
- Produces:
  - `tests/helpers.mjs`: `readProjectFile(relPath)`, `readHtml()`, `extractStyle(html)`, `extractScript(html)`, `extractJsonLd(html)`
  - `index.html` tokens: `--bg`, `--surface`, `--surface-elevated`, `--ink`, `--ink-muted`, `--amber`, `--amber-ink`, `--green`, `--green-hover`, `--border`, `--shadow-color`, `--wood-light`, `--wood-mid`, `--wood-dark`, `--ring-light`, `--ring-mid`, `--ring-dark`, `--font-display`, `--font-body`, `--ease-out`, `--radius-sm`, `--radius-md`, `--radius-lg`, `--nav-h`
  - `index.html` landmarks: `<header id="site-nav">`, `<main id="main-content">`, `<footer id="site-footer">`
  - Progressive-enhancement class: `html.js` set synchronously in `<head>`

- [ ] **Step 1: Create `tests/helpers.mjs` and write the failing Phase 1 test in `tests/structure.test.mjs`**

```javascript
// tests/helpers.mjs
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

export function readProjectFile(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

export function readHtml() {
  return readProjectFile('index.html');
}

export function extractStyle(html) {
  const match = html.match(/<style>([\s\S]*?)<\/style>/i);
  return match ? match[1] : '';
}

export function extractScript(html) {
  const matches = [...html.matchAll(/<script(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/gi)];
  return matches.map((m) => m[1]).join('\n');
}

export function extractJsonLd(html) {
  const match = html.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i);
  return match ? JSON.parse(match[1]) : null;
}
```

```javascript
// tests/structure.test.mjs
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readProjectFile, readHtml, extractStyle, extractScript, extractJsonLd } from './helpers.mjs';

test('Phase 1: Foundation markup, fonts, tokens, light/dark themes, and focus styles', () => {
  const html = readHtml();
  const css = extractStyle(html);
  const js = extractScript(html);

  assert.match(html, /<!doctype html>/i);
  assert.match(html, /<html\s+lang="en">/i);
  assert.match(html, /fonts\.googleapis\.com.*Archivo.*Instrument\+Sans/i);
  assert.match(html, /<header\s+id="site-nav"/);
  assert.match(html, /<main\s+id="main-content"/);
  assert.match(html, /<footer\s+id="site-footer"/);
  assert.match(js, /document\.documentElement\.classList\.add\('js'\)/);

  for (const token of [
    '--bg:', '--surface:', '--ink:', '--ink-muted:',
    '--amber:', '--amber-ink:', '--green:', '--border:',
    '--font-display:', '--font-body:', '--ease-out:'
  ]) {
    assert.ok(css.includes(token), `Missing CSS token ${token}`);
  }

  assert.match(css, /@media\s*\(prefers-color-scheme:\s*dark\)/);
  assert.match(css, /:focus-visible\s*\{[^}]*outline:/);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/structure.test.mjs`
Expected: FAIL with `ENOENT: no such file or directory, open '...\index.html'`

- [ ] **Step 3: Create `index.html` with foundation tokens, light/dark themes, fonts, reset, and landmarks**

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Shreeji Timber Mart — Timber Supplier Unad, Gujarat</title>
  <!-- ANCHOR:HEAD_META -->
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%23231710'/%3E%3Ccircle cx='16' cy='16' r='10' fill='none' stroke='%23E09346' stroke-width='2.5'/%3E%3Ccircle cx='16' cy='16' r='5' fill='none' stroke='%23E09346' stroke-width='2'/%3E%3Ccircle cx='16' cy='16' r='1.8' fill='%23E09346'/%3E%3C/svg%3E">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,600..900&family=Instrument+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
  <script>document.documentElement.classList.add('js');</script>
  <style>
    /* ANCHOR:CSS_TOKENS */
    :root {
      --bg: #F4F1EA;
      --surface: #EAE3D5;
      --surface-elevated: #FFFFFF;
      --ink: #231710;
      --ink-muted: #574437;
      --amber: #B86B23;
      --amber-ink: #8C4710;
      --green: #1E4D38;
      --green-hover: #163B2B;
      --border: rgba(35, 23, 16, 0.14);
      --shadow-color: rgba(35, 23, 16, 0.22);
      --wood-light: #C68642;
      --wood-mid: #8D5524;
      --wood-dark: #4B2E16;
      --ring-light: #DDA35D;
      --ring-mid: #9D622D;
      --ring-dark: #5B3719;
      --font-display: 'Archivo', system-ui, -apple-system, sans-serif;
      --font-body: 'Instrument Sans', system-ui, -apple-system, sans-serif;
      --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
      --radius-sm: 6px;
      --radius-md: 12px;
      --radius-lg: 20px;
      --nav-h: 68px;
      --scroll-progress: 0;
    }

    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #18110C;
        --surface: #241A13;
        --surface-elevated: #2F231A;
        --ink: #F2EDE4;
        --ink-muted: #C8BCB0;
        --amber: #E09346;
        --amber-ink: #E09346;
        --green: #246345;
        --green-hover: #2D7A56;
        --border: rgba(242, 237, 228, 0.14);
        --shadow-color: rgba(0, 0, 0, 0.55);
      }
    }

    /* ANCHOR:CSS_BASE */
    *, *::before, *::after { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--ink);
      font-family: var(--font-body);
      font-size: 1rem;
      line-height: 1.55;
      -webkit-font-smoothing: antialiased;
      overflow-x: clip;
    }
    h1, h2, h3 {
      margin: 0;
      font-family: var(--font-display);
      font-stretch: 112%;
      line-height: 1.08;
      letter-spacing: -0.02em;
    }
    p { margin: 0; }
    a { color: inherit; }
    img, svg { display: block; max-width: 100%; }

    :focus-visible {
      outline: 3px solid var(--amber);
      outline-offset: 3px;
    }

    .container {
      width: min(1200px, calc(100% - 2rem));
      margin-inline: auto;
    }

    .skip-link {
      position: absolute;
      left: -9999px;
      top: 0;
      z-index: 200;
      padding: 0.75rem 1rem;
      background: var(--green);
      color: #FFFFFF;
      font-weight: 600;
      text-decoration: none;
    }
    .skip-link:focus { left: 1rem; top: 1rem; border-radius: var(--radius-sm); }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      min-height: 46px;
      padding: 0.75rem 1.35rem;
      border-radius: var(--radius-sm);
      font-weight: 600;
      font-size: 0.95rem;
      text-decoration: none;
      border: 1.5px solid transparent;
      transition: transform 0.25s var(--ease-out), background-color 0.25s var(--ease-out), border-color 0.25s var(--ease-out);
    }
    .btn:hover { transform: translateY(-2px); }
    .btn--primary { background: var(--green); color: #FFFFFF; }
    .btn--primary:hover { background: var(--green-hover); }
    .btn--secondary { border-color: var(--border); background: var(--surface); color: var(--ink); }
    .btn--secondary:hover { border-color: var(--amber); }

    .eyebrow {
      font-size: 0.78rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.14em;
      color: var(--amber-ink);
    }

    .band { padding-block: clamp(3.5rem, 8vw, 6.25rem); }

    .section-head {
      display: grid;
      gap: 0.65rem;
      max-width: 44rem;
      margin-bottom: clamp(1.75rem, 4vw, 2.75rem);
    }
    .section-head h2 { font-size: clamp(1.9rem, 3.6vw, 3rem); }
    .section-head p { color: var(--ink-muted); font-size: clamp(1rem, 1.4vw, 1.125rem); }

    .js .reveal {
      opacity: 0;
      transform: translateY(22px);
      transition: opacity 0.65s var(--ease-out), transform 0.65s var(--ease-out);
    }
    .js .reveal.is-visible {
      opacity: 1;
      transform: none;
    }

    /* ANCHOR:CSS_COMPONENTS */
    /* ANCHOR:CSS_RESPONSIVE */
  </style>
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to content</a>

  <!-- ANCHOR:HEADER -->
  <header id="site-nav"></header>

  <main id="main-content">
    <!-- ANCHOR:MAIN_SECTIONS -->
  </main>

  <!-- ANCHOR:FOOTER -->
  <footer id="site-footer"></footer>

  <script>
    (() => {
      'use strict';
      // ANCHOR:JS_STATE
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const isFinePointer = window.matchMedia('(pointer: fine) and (hover: hover)').matches;

      // ANCHOR:JS_HELPERS
      // ANCHOR:JS_INIT
    })();
  </script>
</body>
</html>
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/structure.test.mjs`
Expected: PASS (1/1 tests passing)

- [ ] **Step 5: Commit**

```powershell
git add index.html tests/helpers.mjs tests/structure.test.mjs
git commit -m "feat: add foundation HTML skeleton, theme tokens, and test harness"
```

---

### Task 2: Header — Sticky Navigation, Progress Bar & Single Scroll Controller (Microphase 2)

**Files:**
- Modify: `index.html` (`/* ANCHOR:CSS_COMPONENTS */`, `<!-- ANCHOR:HEADER -->`, `// ANCHOR:JS_INIT`)
- Modify: `tests/structure.test.mjs`

**Interfaces:**
- Consumes: `--bg`, `--amber`, `--green`, `--border`, `--nav-h`, `--scroll-progress` from Task 1
- Produces:
  - `#site-nav`, `.is-scrolled` state
  - Sequential primary nav links: `#about`, `#why`, `#how-we-work`, `#leadership`, `#contact`
  - `#scroll-progress` scaled via `transform: scaleX(var(--scroll-progress))`
  - `updateScrollState()` inside one `{ passive: true }` `window` scroll listener + `requestAnimationFrame` lock (`ticking`)

- [ ] **Step 1: Add failing Phase 2 test to `tests/structure.test.mjs`**

```javascript
test('Phase 2: Header sticky nav, sequential anchors, progress bar scaleX, and single passive scroll handler', () => {
  const html = readHtml();
  const css = extractStyle(html);
  const js = extractScript(html);

  assert.match(html, /id="scroll-progress"/);
  assert.match(html, /<nav\s+aria-label="Primary"/);
  assert.match(html, /href="#about"[\s\S]*href="#why"[\s\S]*href="#how-we-work"[\s\S]*href="#leadership"/);
  assert.match(html, /href="#contact"[^>]*>Get a quote</i);

  assert.match(css, /\.scroll-progress\s*\{[^}]*scaleX\(var\(--scroll-progress\)\)/);
  assert.match(css, /#site-nav\.is-scrolled::before/);

  const scrollListeners = js.match(/addEventListener\(['"]scroll['"]/g) || [];
  assert.equal(scrollListeners.length, 1, 'Expected exactly one scroll listener');
  assert.match(js, /\{\s*passive:\s*true\s*\}/);
  assert.match(js, /requestAnimationFrame\(updateScrollState\)/);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/structure.test.mjs`
Expected: FAIL on Phase 2 assertions (`id="scroll-progress"` missing)

- [ ] **Step 3: Implement Header sticky navigation, sequential anchors, progress bar, and scroll controller in `index.html`**

Insert above `/* ANCHOR:CSS_COMPONENTS */`:

```css
    /* === HEADER & PROGRESS BAR === */
    #site-nav {
      position: sticky;
      top: 0;
      z-index: 100;
      height: var(--nav-h);
      display: flex;
      align-items: center;
      border-bottom: 1px solid transparent;
      transition: border-color 0.25s var(--ease-out);
    }
    #site-nav::before {
      content: "";
      position: absolute;
      inset: 0;
      z-index: -1;
      background: color-mix(in srgb, var(--bg) 88%, transparent);
      backdrop-filter: blur(10px);
      opacity: 0;
      transition: opacity 0.25s var(--ease-out);
    }
    #site-nav.is-scrolled { border-bottom-color: var(--border); }
    #site-nav.is-scrolled::before { opacity: 1; }

    .nav-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      width: min(1200px, calc(100% - 2rem));
      margin-inline: auto;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 0.6rem;
      font-family: var(--font-display);
      font-weight: 800;
      font-size: 1rem;
      text-decoration: none;
      letter-spacing: -0.01em;
      white-space: nowrap;
    }
    .brand-mark { width: 28px; height: 28px; flex: none; }
    .nav-links {
      display: flex;
      align-items: center;
      gap: 1.15rem;
      list-style: none;
      margin: 0;
      padding: 0;
    }
    .nav-links a {
      text-decoration: none;
      font-size: 0.9rem;
      font-weight: 500;
      color: var(--ink-muted);
      white-space: nowrap;
    }
    .nav-links a:hover { color: var(--ink); }
    .nav-cta { min-height: 38px; padding: 0.5rem 1rem; font-size: 0.88rem; white-space: nowrap; }

    .scroll-progress {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      z-index: 120;
      background: var(--amber);
      transform-origin: left center;
      transform: scaleX(var(--scroll-progress));
      pointer-events: none;
    }

    @media (max-width: 780px) {
      .nav-links { display: none; }
      .brand { font-size: 0.94rem; }
    }

```

Replace `<header id="site-nav"></header>` with:

```html
  <div id="scroll-progress" class="scroll-progress" aria-hidden="true"></div>
  <header id="site-nav">
    <div class="nav-inner">
      <a class="brand" href="#main-content">
        <svg class="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
          <rect width="32" height="32" rx="6" fill="currentColor" opacity="0.1"/>
          <circle cx="16" cy="16" r="10" fill="none" stroke="var(--amber)" stroke-width="2.4"/>
          <circle cx="16" cy="16" r="5" fill="none" stroke="var(--amber)" stroke-width="2"/>
          <circle cx="16" cy="16" r="1.8" fill="var(--amber)"/>
        </svg>
        <span>Shreeji Timber Mart</span>
      </a>
      <nav aria-label="Primary">
        <ul class="nav-links">
          <li><a href="#about">About Us</a></li>
          <li><a href="#why">Why Us</a></li>
          <li><a href="#how-we-work">How We Work</a></li>
          <li><a href="#leadership">Leadership</a></li>
        </ul>
      </nav>
      <a class="btn btn--primary nav-cta" href="#contact">Get a quote</a>
    </div>
  </header>
```

Replace `// ANCHOR:JS_INIT` with:

```javascript
      const navEl = document.getElementById('site-nav');
      let ticking = false;

      // ANCHOR:JS_SCROLL_HOOKS

      function updateScrollState() {
        ticking = false;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
        document.documentElement.style.setProperty('--scroll-progress', progress.toFixed(4));
        if (navEl) navEl.classList.toggle('is-scrolled', window.scrollY > 24);
        // ANCHOR:JS_SCROLL_TICK
      }

      function onScroll() {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateScrollState);
        }
      }

      window.addEventListener('scroll', onScroll, { passive: true });
      updateScrollState();
      // ANCHOR:JS_INIT
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/structure.test.mjs`
Expected: PASS (2/2 tests passing)

- [ ] **Step 5: Commit**

```powershell
git add index.html tests/structure.test.mjs
git commit -m "feat: add sticky header, sequential nav links, scroll progress bar, and scroll controller"
```

---

### Task 3: Hero Section — Headline, Dual CTAs, Ambient Glow & Load-In (Microphase 3)

**Files:**
- Modify: `index.html` (`/* ANCHOR:CSS_COMPONENTS */`, `<!-- ANCHOR:MAIN_SECTIONS -->`)
- Modify: `tests/structure.test.mjs`

**Interfaces:**
- Consumes: `.container`, `.btn`, `.eyebrow`, `--nav-h`, `--amber`, `--ease-out`
- Produces: `<section id="hero">` with `.hero-grid`, `.hero-copy`, `.hero-actions` (linking `#contact` and `#about`), `.hero-stage` container slot (populated by Task 4), `.hero-glow`, and `@keyframes hero-rise`

- [ ] **Step 1: Add failing Phase 3 test to `tests/structure.test.mjs`**

```javascript
test('Phase 3: Hero headline, dual CTAs, load-in animation, ambient glow, and single-screen height', () => {
  const html = readHtml();
  const css = extractStyle(html);

  assert.match(html, /<section\s+id="hero"/);
  assert.match(html, /<h1>[\s\S]*Unad[\s\S]*<\/h1>/i);
  assert.match(html, /class="btn btn--primary"[^>]*href="#contact"/);
  assert.match(html, /class="btn btn--secondary"[^>]*href="#about"/);
  assert.match(html, /class="hero-stage"/);

  assert.match(css, /#hero\s*\{[^}]*min-height:\s*calc\(100svh - var\(--nav-h\)\)/);
  assert.match(css, /\.hero-glow\b/);
  assert.match(css, /@keyframes hero-rise/);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/structure.test.mjs`
Expected: FAIL on Phase 3 assertions (`<section id="hero"` missing)

- [ ] **Step 3: Implement Hero section layout, CTAs, ambient glow, and load-in animation in `index.html`**

Insert above `/* ANCHOR:CSS_COMPONENTS */`:

```css
    /* === HERO === */
    #hero {
      position: relative;
      min-height: calc(100svh - var(--nav-h));
      display: grid;
      align-items: center;
      padding-block: clamp(2rem, 5vh, 4rem);
      overflow: clip;
    }
    .hero-glow {
      position: absolute;
      inset: -15% -10% auto auto;
      width: min(620px, 90vw);
      aspect-ratio: 1;
      border-radius: 50%;
      background: radial-gradient(circle, color-mix(in srgb, var(--amber) 24%, transparent) 0%, transparent 68%);
      pointer-events: none;
      z-index: 0;
    }
    .hero-grid {
      position: relative;
      z-index: 1;
      display: grid;
      grid-template-columns: 1.05fr 0.95fr;
      gap: clamp(2rem, 5vw, 4rem);
      align-items: center;
    }
    .hero-copy { display: grid; gap: 1.15rem; }
    .hero-copy h1 { font-size: clamp(2.2rem, 5.2vw, 4.1rem); }
    .hero-lead {
      max-width: 34rem;
      color: var(--ink-muted);
      font-size: clamp(1rem, 1.5vw, 1.18rem);
    }
    .hero-actions { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 0.35rem; }
    .hero-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem 1.5rem;
      font-size: 0.88rem;
      color: var(--ink-muted);
      padding-top: 0.5rem;
    }
    .hero-stage {
      position: relative;
      display: grid;
      place-items: center;
      min-height: 290px;
      perspective: 1100px;
    }
    .js .hero-copy > * {
      animation: hero-rise 0.7s var(--ease-out) both;
    }
    .js .hero-copy > *:nth-child(2) { animation-delay: 0.08s; }
    .js .hero-copy > *:nth-child(3) { animation-delay: 0.16s; }
    .js .hero-copy > *:nth-child(4) { animation-delay: 0.24s; }
    .js .hero-copy > *:nth-child(5) { animation-delay: 0.32s; }
    @keyframes hero-rise {
      from { opacity: 0; transform: translateY(16px); }
      to { opacity: 1; transform: none; }
    }
    @media (max-width: 860px) {
      .hero-grid { grid-template-columns: 1fr; text-align: left; gap: 1.5rem; }
      .hero-stage { min-height: 200px; }
    }

```

Insert above `<!-- ANCHOR:MAIN_SECTIONS -->`:

```html
    <section id="hero" aria-labelledby="hero-title">
      <div class="hero-glow" aria-hidden="true"></div>
      <div class="container hero-grid">
        <div class="hero-copy">
          <p class="eyebrow">Shreeji Timber Mart · Unad, Gujarat</p>
          <h1 id="hero-title">Seasoned Timber &amp; Cut-to-Size Wood from Unad.</h1>
          <p class="hero-lead">Reliable Neem, Babul, Mango, Saag, and structural plywood stocked dry, sawn accurately, and dispatched straight to your site.</p>
          <div class="hero-actions">
            <a class="btn btn--primary" href="#contact">Request Quote</a>
            <a class="btn btn--secondary" href="#about">About Our Yard</a>
          </div>
          <p class="hero-meta">
            <span>Seasoned yard stock</span>
            <span>Custom saw sizing</span>
            <span data-placeholder="client">20+ years serving North Gujarat</span>
          </p>
        </div>
        <div class="hero-stage" aria-hidden="true">
          <!-- ANCHOR:HERO_BEAM -->
        </div>
      </div>
    </section>

```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/structure.test.mjs`
Expected: PASS (3/3 tests passing)

- [ ] **Step 5: Commit**

```powershell
git add index.html tests/structure.test.mjs
git commit -m "feat: add hero section with dual CTAs, ambient glow, and load-in animation"
```

---

### Task 4: Hero 6-Face CSS 3D Timber Beam & End-Grain Textures (Microphase 4)

**Files:**
- Modify: `index.html` (`/* ANCHOR:CSS_COMPONENTS */`, `<!-- ANCHOR:HERO_BEAM -->`)
- Modify: `tests/structure.test.mjs`

**Interfaces:**
- Consumes: `.hero-stage` (`perspective: 1100px`), `--wood-light`, `--wood-mid`, `--wood-dark`, `--ring-light`, `--ring-mid`, `--ring-dark`, `--shadow-color`
- Produces:
  - `.beam-tilt` wrapper with `--tilt-x: 0deg; --tilt-y: 0deg;` (consumed by Task 5)
  - `.beam` (`transform-style: preserve-3d`, animated via `@keyframes beam-spin`)
  - 6 `.beam-face` elements (`front`, `back`, `top`, `bottom`, `left`, `right`) with `backface-visibility: hidden`
  - `.beam-shadow` elliptical ground shadow and mobile `--beam-w: 170px` scale-down

- [ ] **Step 1: Add failing Phase 4 test to `tests/structure.test.mjs`**

```javascript
test('Phase 4: 6-face CSS 3D beam with grain/end-grain textures, spin keyframes, shadow, and mobile scaling', () => {
  const html = readHtml();
  const css = extractStyle(html);

  const faces = html.match(/class="beam-face beam-face--(front|back|top|bottom|left|right)"/g) || [];
  assert.equal(faces.length, 6, 'Expected 6 distinct 3D beam faces');
  assert.match(html, /class="beam-tilt"/);
  assert.match(html, /class="beam-shadow"/);

  assert.match(css, /transform-style:\s*preserve-3d/);
  assert.match(css, /backface-visibility:\s*hidden/);
  assert.match(css, /repeating-radial-gradient/);
  assert.match(css, /@keyframes beam-spin/);
  assert.match(css, /--beam-w:\s*170px/);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/structure.test.mjs`
Expected: FAIL (`Expected 6 distinct 3D beam faces`)

- [ ] **Step 3: Implement 6-face 3D timber beam, CSS wood/end-grain textures, and shadow in `index.html`**

Insert above `/* ANCHOR:CSS_COMPONENTS */`:

```css
    /* === 3D TIMBER BEAM === */
    .hero-stage {
      --beam-w: 256px;
      --beam-h: 82px;
      --beam-d: 82px;
      --tilt-x: 0deg;
      --tilt-y: 0deg;
    }
    .beam-tilt {
      transform-style: preserve-3d;
      transform: rotateX(var(--tilt-x)) rotateY(var(--tilt-y));
      transition: transform 0.35s var(--ease-out);
    }
    .beam {
      position: relative;
      width: var(--beam-w);
      height: var(--beam-h);
      transform-style: preserve-3d;
      animation: beam-spin 18s linear infinite;
    }
    .beam-face {
      position: absolute;
      inset: 0;
      backface-visibility: hidden;
      border-radius: 2px;
      background-color: var(--wood-mid);
      background-image:
        repeating-linear-gradient(
          3deg,
          transparent 0 6px,
          rgba(35, 23, 16, 0.18) 6px 8px,
          transparent 8px 15px,
          rgba(255, 224, 178, 0.08) 15px 17px
        ),
        linear-gradient(180deg, var(--wood-light) 0%, var(--wood-mid) 55%, var(--wood-dark) 100%);
      box-shadow: inset 0 0 0 1px rgba(35, 23, 16, 0.25);
    }
    .beam-face--front { transform: rotateY(0deg) translateZ(calc(var(--beam-d) / 2)); }
    .beam-face--back {
      transform: rotateY(180deg) translateZ(calc(var(--beam-d) / 2));
      filter: brightness(0.86);
    }
    .beam-face--top {
      height: var(--beam-d);
      top: calc((var(--beam-h) - var(--beam-d)) / 2);
      transform: rotateX(90deg) translateZ(calc(var(--beam-h) / 2));
      filter: brightness(1.1);
    }
    .beam-face--bottom {
      height: var(--beam-d);
      top: calc((var(--beam-h) - var(--beam-d)) / 2);
      transform: rotateX(-90deg) translateZ(calc(var(--beam-h) / 2));
      filter: brightness(0.72);
    }
    .beam-face--right,
    .beam-face--left {
      width: var(--beam-d);
      left: calc((var(--beam-w) - var(--beam-d)) / 2);
      background-color: var(--ring-mid);
      background-image:
        repeating-radial-gradient(
          circle at 58% 44%,
          var(--ring-light) 0 3px,
          var(--ring-mid) 3px 6px,
          var(--ring-dark) 6px 8px
        );
    }
    .beam-face--right {
      transform: rotateY(90deg) translateZ(calc(var(--beam-w) / 2));
      filter: brightness(1.04);
    }
    .beam-face--left {
      transform: rotateY(-90deg) translateZ(calc(var(--beam-w) / 2));
      filter: brightness(0.82);
    }
    .beam-shadow {
      width: calc(var(--beam-w) * 0.92);
      height: 26px;
      margin-top: 2.2rem;
      border-radius: 50%;
      background: radial-gradient(ellipse at center, var(--shadow-color) 0%, transparent 72%);
      transform: scaleX(1.04);
    }
    @keyframes beam-spin {
      0%   { transform: rotateX(-16deg) rotateY(0deg) rotateZ(-4deg); }
      50%  { transform: rotateX(10deg) rotateY(180deg) rotateZ(4deg); }
      100% { transform: rotateX(-16deg) rotateY(360deg) rotateZ(-4deg); }
    }
    @media (max-width: 860px) {
      .hero-stage {
        --beam-w: 170px;
        --beam-h: 58px;
        --beam-d: 58px;
      }
      .beam-shadow { margin-top: 1.4rem; height: 20px; }
    }

```

Replace `<!-- ANCHOR:HERO_BEAM -->` with:

```html
          <div class="beam-tilt">
            <div class="beam">
              <div class="beam-face beam-face--front"></div>
              <div class="beam-face beam-face--back"></div>
              <div class="beam-face beam-face--top"></div>
              <div class="beam-face beam-face--bottom"></div>
              <div class="beam-face beam-face--right"></div>
              <div class="beam-face beam-face--left"></div>
            </div>
          </div>
          <div class="beam-shadow"></div>
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/structure.test.mjs`
Expected: PASS (4/4 tests passing)

- [ ] **Step 5: Commit**

```powershell
git add index.html tests/structure.test.mjs
git commit -m "feat: add 6-face CSS 3D timber beam with wood and end-grain textures"
```

---

### Task 5: Mouse Tilt Helper & Hero Stage Tilt (Microphase 5)

**Files:**
- Modify: `index.html` (`// ANCHOR:JS_HELPERS`, `// ANCHOR:JS_INIT`)
- Modify: `tests/structure.test.mjs`

**Interfaces:**
- Consumes: `prefersReducedMotion`, `isFinePointer`, `.hero-stage`, `.beam-tilt`, `--tilt-x`, `--tilt-y`
- Produces: `attachTilt(triggerEl, targetEl, maxDeg)` reusable by Hero Stage (Task 5) and Species Cards inside About Us (Task 7)

- [ ] **Step 1: Add failing Phase 5 test to `tests/structure.test.mjs`**

```javascript
test('Phase 5: Hero stage mouse tilt helper gated on fine pointer and reduced motion', () => {
  const html = readHtml();
  const js = extractScript(html);

  assert.match(js, /function attachTilt\(triggerEl,\s*targetEl,\s*maxDeg\)/);
  assert.match(js, /if\s*\(prefersReducedMotion\s*\|\|\s*!isFinePointer\s*\|\|\s*!triggerEl\s*\|\|\s*!targetEl\)\s*return/);
  assert.match(js, /--tilt-x/);
  assert.match(js, /--tilt-y/);
  assert.match(js, /mouseleave/);
  assert.match(js, /attachTilt\(document\.querySelector\('\.hero-stage'\),\s*document\.querySelector\('\.beam-tilt'\),\s*12\)/);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/structure.test.mjs`
Expected: FAIL (`function attachTilt` missing)

- [ ] **Step 3: Implement shared `attachTilt` helper and attach to hero stage in `index.html`**

Insert above `// ANCHOR:JS_HELPERS`:

```javascript
      function attachTilt(triggerEl, targetEl, maxDeg) {
        if (prefersReducedMotion || !isFinePointer || !triggerEl || !targetEl) return;

        triggerEl.addEventListener('mousemove', (event) => {
          const rect = triggerEl.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const nx = (event.clientX - rect.left) / rect.width - 0.5;
          const ny = (event.clientY - rect.top) / rect.height - 0.5;
          targetEl.style.setProperty('--tilt-x', `${(-ny * maxDeg * 2).toFixed(2)}deg`);
          targetEl.style.setProperty('--tilt-y', `${(nx * maxDeg * 2).toFixed(2)}deg`);
        });

        triggerEl.addEventListener('mouseleave', () => {
          targetEl.style.setProperty('--tilt-x', '0deg');
          targetEl.style.setProperty('--tilt-y', '0deg');
        });
      }

```

Insert above `// ANCHOR:JS_INIT`:

```javascript
      attachTilt(document.querySelector('.hero-stage'), document.querySelector('.beam-tilt'), 12);
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/structure.test.mjs`
Expected: PASS (5/5 tests passing)

- [ ] **Step 5: Commit**

```powershell
git add index.html tests/structure.test.mjs
git commit -m "feat: add reusable mouse tilt helper for hero beam stage"
```

---

### Task 6: About Us — Company Overview, Yard Highlights & Seamless Species Marquee (Microphase 6)

**Files:**
- Modify: `index.html` (`/* ANCHOR:CSS_COMPONENTS */`, `<!-- ANCHOR:MAIN_SECTIONS -->`)
- Modify: `tests/structure.test.mjs`

**Interfaces:**
- Consumes: `.band`, `.container`, `.section-head`, `.eyebrow`, `--surface`, `--surface-elevated`, `--border`, `--amber`, `--amber-ink`
- Produces:
  - `<section id="about">` containing company background copy, 3 yard highlights, `.marquee-band` with 2 identical `.marquee-group` halves (second `aria-hidden="true"`) animated with `translate3d(-50%, 0, 0)`
  - `<!-- ANCHOR:ABOUT_SPECIES -->` slot inside `#about` for Task 7's 4 timber species cards & plywood bar

- [ ] **Step 1: Add failing Phase 6 test to `tests/structure.test.mjs`**

```javascript
test('Phase 6: About Us overview, yard stats, and seamless species marquee inside #about', () => {
  const html = readHtml();
  const css = extractStyle(html);

  assert.match(html, /<section\s+id="about"/);
  assert.match(html, /class="about-grid"/);
  assert.match(html, /class="about-stats"/);
  assert.match(html, /class="marquee-band"/);
  const groups = html.match(/class="marquee-group"/g) || [];
  assert.equal(groups.length, 2, 'Marquee requires two identical tracks for seamless loop');
  assert.match(html, /class="marquee-group"[^>]*aria-hidden="true"/);

  assert.match(css, /@keyframes marquee-scroll/);
  assert.match(css, /translate3d\(-50%,\s*0,\s*0\)/);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/structure.test.mjs`
Expected: FAIL (`<section id="about"` missing)

- [ ] **Step 3: Implement About Us company story, yard highlights, and seamless marquee in `index.html`**

Insert above `/* ANCHOR:CSS_COMPONENTS */`:

```css
    /* === ABOUT US & MARQUEE === */
    #about {
      background: var(--surface);
      border-top: 1px solid var(--border);
    }
    .about-grid {
      display: grid;
      grid-template-columns: 1.2fr 0.8fr;
      gap: clamp(1.5rem, 4vw, 3rem);
      align-items: start;
      margin-bottom: 2.25rem;
    }
    .about-copy { display: grid; gap: 0.9rem; }
    .about-copy h2 { font-size: clamp(1.9rem, 3.6vw, 2.95rem); }
    .about-copy p { color: var(--ink-muted); font-size: clamp(0.98rem, 1.3vw, 1.08rem); }
    .about-stats {
      display: grid;
      gap: 0.85rem;
    }
    .about-stat {
      padding: 1rem 1.2rem;
      border-radius: var(--radius-md);
      background: var(--surface-elevated);
      border: 1px solid var(--border);
    }
    .about-stat strong {
      display: block;
      font-family: var(--font-display);
      font-size: 1.28rem;
      color: var(--amber-ink);
    }
    .about-stat span { font-size: 0.9rem; color: var(--ink-muted); }

    .marquee-band {
      overflow: hidden;
      border-block: 1px solid var(--border);
      background: var(--bg);
      padding-block: 0.85rem;
      margin-bottom: 2.25rem;
    }
    .marquee-track {
      display: flex;
      width: max-content;
      animation: marquee-scroll 26s linear infinite;
    }
    .marquee-group {
      display: flex;
      align-items: center;
      gap: 1.75rem;
      padding-right: 1.75rem;
      font-family: var(--font-display);
      font-weight: 700;
      font-size: 0.92rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      white-space: nowrap;
    }
    .marquee-dot { color: var(--amber); }
    @keyframes marquee-scroll {
      from { transform: translate3d(0, 0, 0); }
      to { transform: translate3d(-50%, 0, 0); }
    }
    @media (max-width: 860px) {
      .about-grid { grid-template-columns: 1fr; }
    }

```

Insert above `<!-- ANCHOR:MAIN_SECTIONS -->`:

```html
    <section id="about" class="band" aria-labelledby="about-title">
      <div class="container about-grid reveal">
        <div class="about-copy">
          <p class="eyebrow">About Us</p>
          <h2 id="about-title">Rooted in Unad, supplying timber that builds to last.</h2>
          <p data-placeholder="client">Shreeji Timber Mart is a family-led timber yard in Unad, Gujarat serving local contractors, furniture makers, and homeowners with carefully seasoned hardwood and graded plywood.</p>
          <p>Every beam, batten, and plank is graded by moisture and grain before sawing so crews receive straight, workable lumber without costly site delays.</p>
        </div>
        <div class="about-stats">
          <div class="about-stat">
            <strong>Unad, Gujarat</strong>
            <span>Central timber yard &amp; sawmilling floor</span>
          </div>
          <div class="about-stat">
            <strong>5-Leader Team</strong>
            <span>Direct yard oversight from grading to dispatch</span>
          </div>
          <div class="about-stat">
            <strong data-placeholder="client">50 km+ Radius</strong>
            <span>Scheduled tractor &amp; tempo delivery to active sites</span>
          </div>
        </div>
      </div>

      <div class="marquee-band" aria-label="Available timber and services">
        <div class="marquee-track">
          <div class="marquee-group">
            <span>Saag (Teak)</span><span class="marquee-dot" aria-hidden="true">/</span>
            <span>Neem</span><span class="marquee-dot" aria-hidden="true">/</span>
            <span>Babul</span><span class="marquee-dot" aria-hidden="true">/</span>
            <span>Mango</span><span class="marquee-dot" aria-hidden="true">/</span>
            <span>Commercial Plywood</span><span class="marquee-dot" aria-hidden="true">/</span>
            <span>Cut to Size · Unad</span><span class="marquee-dot" aria-hidden="true">/</span>
          </div>
          <div class="marquee-group" aria-hidden="true">
            <span>Saag (Teak)</span><span class="marquee-dot">/</span>
            <span>Neem</span><span class="marquee-dot">/</span>
            <span>Babul</span><span class="marquee-dot">/</span>
            <span>Mango</span><span class="marquee-dot">/</span>
            <span>Commercial Plywood</span><span class="marquee-dot">/</span>
            <span>Cut to Size · Unad</span><span class="marquee-dot">/</span>
          </div>
        </div>
      </div>

      <!-- ANCHOR:ABOUT_SPECIES -->
    </section>

```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/structure.test.mjs`
Expected: PASS (6/6 tests passing)

- [ ] **Step 5: Commit**

```powershell
git add index.html tests/structure.test.mjs
git commit -m "feat: add About Us company overview, yard stats, and seamless species marquee"
```

---

### Task 7: Timber Inventory Inside About Us — 4 Species Cards, Plywood Bar, Tilt & Reveal (Microphase 7)

**Files:**
- Modify: `index.html` (`/* ANCHOR:CSS_COMPONENTS */`, `<!-- ANCHOR:ABOUT_SPECIES -->`, `// ANCHOR:JS_INIT`)
- Modify: `tests/structure.test.mjs`

**Interfaces:**
- Consumes: `attachTilt(triggerEl, targetEl, maxDeg)` from Task 5, `.reveal` / `.is-visible` from Task 1, `#about` slot from Task 6
- Produces:
  - 4 `.species-card` items (`data-tilt`, `--swatch` pure-CSS textures for Saag, Neem, Babul, Mango) + `.plywood-bar` inside `#about`
  - Shared `IntersectionObserver` revealing `.reveal` elements (reused by Tasks 6, 8, 10, 11)

- [ ] **Step 1: Add failing Phase 7 test to `tests/structure.test.mjs`**

```javascript
test('Phase 7: 4 species cards (Saag, Neem, Babul, Mango), Plywood note, swatches, tilt, and IntersectionObserver inside #about', () => {
  const html = readHtml();
  const css = extractStyle(html);
  const js = extractScript(html);

  const aboutMatch = html.match(/<section\s+id="about"[\s\S]*?<\/section>/);
  assert.ok(aboutMatch, 'Expected #about section');
  const aboutHtml = aboutMatch[0];

  const cards = aboutHtml.match(/class="species-card\s+reveal"[^>]*data-tilt/g) || [];
  assert.equal(cards.length, 4, 'Expected 4 tilt-enabled species cards inside #about');
  for (const name of ['Saag', 'Neem', 'Babul', 'Mango', 'Plywood']) {
    assert.ok(aboutHtml.includes(name), `#about must mention ${name}`);
  }

  assert.match(css, /\.species-grid\s*\{[^}]*perspective:/);
  assert.match(css, /\.swatch--saag/);
  assert.match(css, /\.swatch--neem/);
  assert.match(css, /\.swatch--babul/);
  assert.match(css, /\.swatch--mango/);

  assert.match(js, /IntersectionObserver/);
  assert.match(js, /querySelectorAll\('\[data-tilt\]'\)/);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/structure.test.mjs`
Expected: FAIL (`Expected 4 tilt-enabled species cards inside #about`)

- [ ] **Step 3: Implement 4 species cards, Plywood strip, CSS swatches, tilt, and IntersectionObserver in `index.html`**

Insert above `/* ANCHOR:CSS_COMPONENTS */`:

```css
    /* === SPECIES CARDS (INSIDE ABOUT US) === */
    .species-heading {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      justify-content: space-between;
      gap: 0.5rem 1rem;
      margin-bottom: 1.25rem;
    }
    .species-heading h3 { font-size: clamp(1.35rem, 2.4vw, 1.85rem); }
    .species-heading p { color: var(--ink-muted); font-size: 0.95rem; }

    .species-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 1.25rem;
      perspective: 1100px;
    }
    .species-card {
      display: grid;
      gap: 0.85rem;
      padding: 1.15rem;
      border-radius: var(--radius-md);
      background: var(--surface-elevated);
      border: 1px solid var(--border);
      transform: rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg));
      transition: transform 0.28s var(--ease-out), opacity 0.6s var(--ease-out);
      will-change: transform;
    }
    .swatch {
      height: 88px;
      border-radius: var(--radius-sm);
      border: 1px solid rgba(35, 23, 16, 0.2);
    }
    .swatch--saag {
      background:
        repeating-linear-gradient(6deg, transparent 0 7px, rgba(55, 29, 10, 0.24) 7px 9px),
        linear-gradient(125deg, #BA7A34, #7F4918);
    }
    .swatch--neem {
      background:
        repeating-linear-gradient(-4deg, transparent 0 6px, rgba(66, 30, 18, 0.2) 6px 8px),
        linear-gradient(125deg, #C7744B, #8E4125);
    }
    .swatch--babul {
      background:
        repeating-linear-gradient(2deg, transparent 0 5px, rgba(31, 18, 11, 0.28) 5px 7px),
        linear-gradient(125deg, #8D5B3C, #52301C);
    }
    .swatch--mango {
      background:
        repeating-linear-gradient(-7deg, transparent 0 8px, rgba(96, 71, 37, 0.16) 8px 10px),
        linear-gradient(125deg, #DFBE88, #B18A53);
    }
    .species-card h4 {
      margin: 0;
      font-family: var(--font-display);
      font-size: 1.18rem;
      line-height: 1.15;
    }
    .species-tag {
      font-size: 0.76rem;
      font-weight: 600;
      color: var(--amber-ink);
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }
    .species-card p { font-size: 0.92rem; color: var(--ink-muted); }

    .plywood-bar {
      margin-top: 1.25rem;
      padding: 1.15rem 1.35rem;
      border-radius: var(--radius-md);
      background: var(--surface-elevated);
      border: 1px solid var(--border);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem 1.5rem;
    }
    .plywood-bar strong { font-family: var(--font-display); font-size: 1.05rem; }
    .plywood-bar p { color: var(--ink-muted); font-size: 0.94rem; }

    @media (max-width: 1024px) {
      .species-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 560px) {
      .species-grid { grid-template-columns: 1fr; }
    }

```

Replace `<!-- ANCHOR:ABOUT_SPECIES -->` with:

```html
      <div class="container">
        <div class="species-heading reveal">
          <h3>Timber &amp; Board Stock We Supply</h3>
          <p>Four core hardwoods stocked in standard and custom sections, plus graded plywood.</p>
        </div>
        <div class="species-grid">
          <article class="species-card reveal" data-tilt>
            <div class="swatch swatch--saag" aria-hidden="true"></div>
            <span class="species-tag">Door Frames · Joinery</span>
            <h4>Saag (Indian Teak)</h4>
            <p>Dense, oil-rich grain for main doors, chowkhats, and heirloom furniture that lasts decades.</p>
          </article>
          <article class="species-card reveal" data-tilt>
            <div class="swatch swatch--neem" aria-hidden="true"></div>
            <span class="species-tag">Rafters · Pest-Resistant</span>
            <h4>Neem</h4>
            <p>Naturally bitter heartwood prized for interior framing, roof battens, and sturdy household frames.</p>
          </article>
          <article class="species-card reveal" data-tilt>
            <div class="swatch swatch--babul" aria-hidden="true"></div>
            <span class="species-tag">Heavy Duty · Formwork</span>
            <h4>Babul</h4>
            <p>Hard, high-impact acacia for construction supports, agricultural tools, and site bracing.</p>
          </article>
          <article class="species-card reveal" data-tilt>
            <div class="swatch swatch--mango" aria-hidden="true"></div>
            <span class="species-tag">Furniture · Crates</span>
            <h4>Mango</h4>
            <p>Workable light-toned hardwood suited for indoor cabinetry, panelling, and packaging crates.</p>
          </article>
        </div>
        <div class="plywood-bar reveal">
          <div>
            <strong>Commercial &amp; Marine Plywood</strong>
            <p>MR, BWR, and shuttering sheets in standard thicknesses, cut to sheet lists on request.</p>
          </div>
          <a class="btn btn--secondary" href="#contact">Ask for Sheet Sizes</a>
        </div>
      </div>
```

Insert above `// ANCHOR:JS_INIT`:

```javascript
      document.querySelectorAll('[data-tilt]').forEach((card) => attachTilt(card, card, 7));

      const revealEls = document.querySelectorAll('.reveal');
      if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        revealEls.forEach((el) => el.classList.add('is-visible'));
      } else {
        const observer = new IntersectionObserver(
          (entries, obs) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                obs.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.14 }
        );
        revealEls.forEach((el) => observer.observe(el));
      }
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/structure.test.mjs`
Expected: PASS (7/7 tests passing)

- [ ] **Step 5: Commit**

```powershell
git add index.html tests/structure.test.mjs
git commit -m "feat: add 4 timber species cards, plywood strip, tilt, and reveal inside About Us"
```

---

### Task 8: Why Choose Us — 4 Inline SVG Value Pillars (Microphase 8)

**Files:**
- Modify: `index.html` (`/* ANCHOR:CSS_COMPONENTS */`, `<!-- ANCHOR:MAIN_SECTIONS -->`)
- Modify: `tests/structure.test.mjs`

**Interfaces:**
- Consumes: `.band`, `.section-head`, `.reveal`, `--surface-elevated`, `--green`, `--border`
- Produces: `<section id="why">` sequentially placed immediately after `#about` with 4 `.why-card.reveal` items (**Seasoned Stock**, **Cut to Size**, **Reliable Delivery**, **Fair Pricing**), each with a crisp `viewBox="0 0 24 24"` inline SVG (`aria-hidden="true"`)

- [ ] **Step 1: Add failing Phase 8 test to `tests/structure.test.mjs`**

```javascript
test('Phase 8: Why Choose Us section placed after About Us with 4 inline SVG icon pillars', () => {
  const html = readHtml();
  assert.match(html, /<section\s+id="why"/);
  const whyCards = html.match(/class="why-card reveal"/g) || [];
  assert.equal(whyCards.length, 4, 'Expected 4 why-choose-us cards');

  for (const pillar of ['Seasoned Stock', 'Cut to Size', 'Reliable Delivery', 'Fair Pricing']) {
    assert.ok(html.includes(pillar), `Missing pillar: ${pillar}`);
  }
  const icons = html.match(/class="why-icon"[^>]*viewBox="0 0 24 24"/g) || [];
  assert.equal(icons.length, 4, 'Expected 4 crisp 24x24 inline SVG icons');
  assert.ok(html.indexOf('id="about"') < html.indexOf('id="why"'), '#why must follow #about');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/structure.test.mjs`
Expected: FAIL (`<section id="why"` missing)

- [ ] **Step 3: Implement Why Choose Us 4-pillar section and inline SVG icons in `index.html`**

Insert above `/* ANCHOR:CSS_COMPONENTS */`:

```css
    /* === WHY CHOOSE US === */
    .why-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 1.25rem;
    }
    .why-card {
      display: grid;
      gap: 0.75rem;
      align-content: start;
      padding: 1.35rem;
      border-radius: var(--radius-md);
      background: var(--surface-elevated);
      border: 1px solid var(--border);
    }
    .why-icon {
      width: 32px;
      height: 32px;
      padding: 5px;
      border-radius: var(--radius-sm);
      background: color-mix(in srgb, var(--green) 14%, transparent);
      color: var(--green);
    }
    .why-card h3 { font-size: 1.12rem; }
    .why-card p { font-size: 0.93rem; color: var(--ink-muted); }

    @media (prefers-color-scheme: dark) {
      .why-icon {
        background: color-mix(in srgb, var(--amber) 18%, transparent);
        color: var(--amber);
      }
    }
    @media (max-width: 1024px) {
      .why-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 560px) {
      .why-grid { grid-template-columns: 1fr; }
    }

```

Insert above `<!-- ANCHOR:MAIN_SECTIONS -->`:

```html
    <section id="why" class="band" aria-labelledby="why-title">
      <div class="container">
        <div class="section-head reveal">
          <p class="eyebrow">Why Choose Us</p>
          <h2 id="why-title">Dependable wood without site delays.</h2>
        </div>
        <div class="why-grid">
          <article class="why-card reveal">
            <svg class="why-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>
            </svg>
            <h3>Seasoned Stock</h3>
            <p>Dry, stabilized lots stored under cover to minimize warping and shrinkage on site.</p>
          </article>
          <article class="why-card reveal">
            <svg class="why-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 17h18M5 17l4-9 3 4 4-6 3 11"/>
            </svg>
            <h3>Cut to Size</h3>
            <p>Sawed cleanly to your carpenter or contractor measurement list before dispatch.</p>
          </article>
          <article class="why-card reveal">
            <svg class="why-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>
            </svg>
            <h3>Reliable Delivery</h3>
            <p>Timely dispatch from Unad so crews never wait idle for frames, rafters, or ply.</p>
          </article>
          <article class="why-card reveal">
            <svg class="why-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 3v18M16 7.5c0-1.7-1.8-3-4-3s-4 1.3-4 3 1.8 2.6 4 3 4 1.3 4 3-1.8 3-4 3-4-1.3-4-3"/>
            </svg>
            <h3>Fair Pricing</h3>
            <p>Clear per-CFT and sheet rates directly from the yard with transparent grade selection.</p>
          </article>
        </div>
      </div>
    </section>

```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/structure.test.mjs`
Expected: PASS (8/8 tests passing)

- [ ] **Step 5: Commit**

```powershell
git add index.html tests/structure.test.mjs
git commit -m "feat: add Why Choose Us section with 4 inline SVG pillars after About Us"
```

---

### Task 9: How We Work — Scroll-Driven 5-Plank Stack (Microphase 9)

**Files:**
- Modify: `index.html` (`/* ANCHOR:CSS_COMPONENTS */`, `<!-- ANCHOR:MAIN_SECTIONS -->`, `// ANCHOR:JS_SCROLL_HOOKS`, `// ANCHOR:JS_SCROLL_TICK`)
- Modify: `tests/structure.test.mjs`

**Interfaces:**
- Consumes: Single passive scroll handler (`updateScrollState()`), `--p` (`0..1`), `--wood-light`/`--wood-mid`/`--wood-dark`
- Produces:
  - `<section id="how-we-work" class="planks-section">` (`min-height: 230vh`) immediately after `#why`
  - `.plank-stage` with CSS fallback `--p: 0.45;` (no-JS safe) and 5 `.plank` layers driven solely by `--p` in CSS `calc(...)`
  - 3 `.process-step` items (`data-step="0"`, `data-step="1"`, `data-step="2"`): Choose (`p < 0.34`), Cut (`0.34 <= p < 0.67`), Deliver (`p >= 0.67`) toggling `.is-active` and `aria-current="step"`

- [ ] **Step 1: Add failing Phase 9 test to `tests/structure.test.mjs`**

```javascript
test('Phase 9: How We Work 230vh pinned plank stack with 5 planks driven by --p and 34%/67% thresholds', () => {
  const html = readHtml();
  const css = extractStyle(html);
  const js = extractScript(html);

  assert.match(html, /<section\s+id="how-we-work"\s+class="planks-section"/);
  const planks = html.match(/class="plank plank--[1-5]"/g) || [];
  assert.equal(planks.length, 5, 'Expected 5 planks in stack');
  const steps = html.match(/class="process-step[^"]*"\s+data-step="[012]"/g) || [];
  assert.equal(steps.length, 3, 'Expected 3 process steps (Choose, Cut, Deliver)');

  assert.match(css, /\.planks-section\s*\{[^}]*min-height:\s*230vh/);
  assert.match(css, /--p:\s*0\.45/);
  assert.match(css, /var\(--p\)/);

  assert.match(js, /setProperty\('--p'/);
  assert.match(js, /0\.34/);
  assert.match(js, /0\.67/);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/structure.test.mjs`
Expected: FAIL (`<section id="how-we-work" class="planks-section"` missing)

- [ ] **Step 3: Implement 230vh pinned plank section, 5 CSS-var-driven planks, and scroll thresholds in `index.html`**

Insert above `/* ANCHOR:CSS_COMPONENTS */`:

```css
    /* === HOW WE WORK (PLANK STACK SCROLL) === */
    .planks-section {
      position: relative;
      min-height: 230vh;
      background: var(--surface);
      border-block: 1px solid var(--border);
    }
    .planks-sticky {
      position: sticky;
      top: var(--nav-h);
      min-height: calc(100svh - var(--nav-h));
      display: grid;
      align-items: center;
      padding-block: clamp(2rem, 5vh, 3.5rem);
    }
    .planks-layout {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: clamp(2rem, 5vw, 4rem);
      align-items: center;
    }
    .plank-stage {
      --p: 0.45;
      position: relative;
      height: clamp(250px, 38vh, 340px);
      display: grid;
      place-items: center;
      perspective: 1000px;
    }
    .plank {
      position: absolute;
      width: min(300px, 78%);
      height: 40px;
      border-radius: 5px;
      border: 1px solid rgba(35, 23, 16, 0.35);
      background-image:
        repeating-linear-gradient(2deg, transparent 0 6px, rgba(35, 23, 16, 0.16) 6px 8px),
        linear-gradient(90deg, var(--wood-dark), var(--wood-mid), var(--wood-light));
      box-shadow: 0 14px 26px -14px var(--shadow-color);
      transform-style: preserve-3d;
      will-change: transform;
      --offset: calc(var(--i) - 2);
      transform:
        rotateX(calc(54deg - (14deg * var(--p))))
        rotateZ(calc(-20deg + (16deg * var(--p)) + (var(--offset) * 3deg * var(--p))))
        translate3d(
          calc(var(--offset) * 10px * var(--p)),
          calc(var(--offset) * (10px + 34px * var(--p))),
          calc(var(--offset) * 14px * var(--p))
        );
    }
    .plank--1 { --i: 0; }
    .plank--2 { --i: 1; filter: brightness(1.06); }
    .plank--3 { --i: 2; filter: brightness(0.95); }
    .plank--4 { --i: 3; filter: brightness(1.1); }
    .plank--5 { --i: 4; filter: brightness(0.88); }

    .process-steps { display: grid; gap: 1rem; margin-top: 1.5rem; }
    .process-step {
      padding: 1rem 1.15rem;
      border-left: 3px solid var(--border);
      border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
      transition: opacity 0.25s var(--ease-out), border-color 0.25s var(--ease-out), background-color 0.25s var(--ease-out);
    }
    .js .process-step { opacity: 0.48; }
    .js .process-step.is-active {
      opacity: 1;
      border-left-color: var(--amber);
      background: var(--surface-elevated);
    }
    .process-step h3 { font-size: 1.15rem; margin-bottom: 0.25rem; }
    .process-step p { font-size: 0.94rem; color: var(--ink-muted); }

    @media (max-width: 860px) {
      .planks-layout { grid-template-columns: 1fr; gap: 1.25rem; }
      .plank-stage { height: 210px; }
      .plank { height: 30px; }
    }

```

Insert above `<!-- ANCHOR:MAIN_SECTIONS -->`:

```html
    <section id="how-we-work" class="planks-section" aria-labelledby="process-title">
      <div class="planks-sticky">
        <div class="container planks-layout">
          <div class="plank-stage" aria-hidden="true">
            <div class="plank plank--1"></div>
            <div class="plank plank--2"></div>
            <div class="plank plank--3"></div>
            <div class="plank plank--4"></div>
            <div class="plank plank--5"></div>
          </div>
          <div>
            <div class="section-head">
              <p class="eyebrow">How We Work</p>
              <h2 id="process-title">Three steps from yard stack to site.</h2>
            </div>
            <div class="process-steps">
              <div class="process-step is-active" data-step="0" aria-current="step">
                <h3>1. Choose</h3>
                <p>Select species, moisture grade, and section sizes matched to structural or joinery work.</p>
              </div>
              <div class="process-step" data-step="1">
                <h3>2. Cut</h3>
                <p>Precision yard sawing to your exact beam lengths, battens, or shuttering sheet list.</p>
              </div>
              <div class="process-step" data-step="2">
                <h3>3. Deliver</h3>
                <p>Bundled cleanly and loaded on schedule for Unad and nearby sites across Gujarat.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

```

Replace `// ANCHOR:JS_SCROLL_HOOKS` with:

```javascript
      const plankSection = document.getElementById('how-we-work');
      const plankStage = document.querySelector('.plank-stage');
      const stepEls = [...document.querySelectorAll('.process-step')];
```

Replace `// ANCHOR:JS_SCROLL_TICK` with:

```javascript
        if (plankSection && plankStage) {
          const rect = plankSection.getBoundingClientRect();
          const scrollable = plankSection.offsetHeight - window.innerHeight;
          const p = scrollable > 0 ? Math.min(1, Math.max(0, -rect.top / scrollable)) : 0;
          plankStage.style.setProperty('--p', p.toFixed(4));
          const activeIdx = p >= 0.67 ? 2 : p >= 0.34 ? 1 : 0;
          stepEls.forEach((step, idx) => {
            const active = idx === activeIdx;
            step.classList.toggle('is-active', active);
            if (active) step.setAttribute('aria-current', 'step');
            else step.removeAttribute('aria-current');
          });
        }
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/structure.test.mjs`
Expected: PASS (9/9 tests passing)

- [ ] **Step 5: Commit**

```powershell
git add index.html tests/structure.test.mjs
git commit -m "feat: add How We Work 230vh scroll-driven 5-plank stack and step transitions"
```

---

### Task 10: Our Leadership — 5-Person Balanced Grid (1 Featured Lead + 4 Partners) (Microphase 10)

**Files:**
- Modify: `index.html` (`/* ANCHOR:CSS_COMPONENTS */`, `<!-- ANCHOR:MAIN_SECTIONS -->`)
- Modify: `tests/structure.test.mjs`

**Interfaces:**
- Consumes: `.band`, `.container`, `.section-head`, `.eyebrow`, `.reveal`, `--surface`, `--surface-elevated`, `--amber-ink`, `--ring-light`, `--ring-mid`, `--ring-dark`, `--border`
- Produces:
  - `<section id="leadership">` placed sequentially after `#how-we-work`
  - `.leadership-grid` (`repeat(4, minmax(0, 1fr))` desktop, `repeat(2, minmax(0, 1fr))` tablet, `1fr` mobile)
  - Exactly 5 `<article class="leader-card ... reveal">` profiles: 1 full-width `.leader-card--lead` + 4 symmetric partner cards
  - Pure-CSS end-grain ring `.leader-avatar` monogram placeholders tagged `data-placeholder="client"` until Phase 13 swaps names, designations, bios, and optional `<img loading="lazy">` portraits

- [ ] **Step 1: Add failing Phase 10 test to `tests/structure.test.mjs`**

```javascript
test('Phase 10: Our Leadership section with 5 balanced leader cards (1 featured lead + 4 partners)', () => {
  const html = readHtml();
  const css = extractStyle(html);

  const sectionMatch = html.match(/<section\s+id="leadership"[\s\S]*?<\/section>/);
  assert.ok(sectionMatch, 'Expected #leadership section');
  const secHtml = sectionMatch[0];

  const cards = secHtml.match(/class="leader-card[^"]*reveal"/g) || [];
  assert.equal(cards.length, 5, 'Expected exactly 5 leadership cards');
  assert.match(secHtml, /class="leader-card leader-card--lead reveal"/);

  const avatars = secHtml.match(/class="leader-avatar"/g) || [];
  assert.equal(avatars.length, 5, 'Expected 5 leader avatars');

  assert.match(css, /\.leadership-grid\s*\{[^}]*grid-template-columns:\s*repeat\(4,/);
  assert.match(css, /\.leader-card--lead\s*\{[^}]*grid-column:\s*1\s*\/\s*-1/);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/structure.test.mjs`
Expected: FAIL (`Expected #leadership section`)

- [ ] **Step 3: Implement Our Leadership 5-member grid and pure-CSS monogram avatars in `index.html`**

Insert above `/* ANCHOR:CSS_COMPONENTS */`:

```css
    /* === OUR LEADERSHIP (5 MEMBERS: 1 FEATURED + 4 PARTNERS) === */
    .leadership-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 1.25rem;
    }
    .leader-card {
      display: grid;
      gap: 0.9rem;
      align-content: start;
      padding: 1.3rem;
      border-radius: var(--radius-md);
      background: var(--surface-elevated);
      border: 1px solid var(--border);
    }
    .leader-card--lead {
      grid-column: 1 / -1;
      grid-template-columns: auto 1fr;
      align-items: center;
      gap: 1.25rem 1.75rem;
      padding: 1.65rem;
      background: var(--surface);
    }
    .leader-avatar {
      width: 68px;
      height: 68px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      font-family: var(--font-display);
      font-weight: 800;
      font-size: 1.15rem;
      letter-spacing: 0.04em;
      color: #FFFFFF;
      border: 3px solid var(--amber);
      background:
        repeating-radial-gradient(
          circle at 46% 44%,
          var(--ring-mid) 0 4px,
          var(--ring-dark) 4px 8px
        );
      flex: none;
    }
    .leader-card--lead .leader-avatar {
      width: 84px;
      height: 84px;
      font-size: 1.35rem;
    }
    .leader-info { display: grid; gap: 0.35rem; }
    .leader-role {
      font-size: 0.76rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.09em;
      color: var(--amber-ink);
    }
    .leader-info h3 { font-size: 1.18rem; }
    .leader-card--lead .leader-info h3 { font-size: 1.42rem; }
    .leader-info p { font-size: 0.92rem; color: var(--ink-muted); }

    @media (max-width: 1024px) {
      .leadership-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 600px) {
      .leadership-grid { grid-template-columns: 1fr; }
      .leader-card--lead { grid-template-columns: 1fr; align-items: start; }
    }

```

Insert above `<!-- ANCHOR:MAIN_SECTIONS -->`:

```html
    <section id="leadership" class="band" aria-labelledby="leadership-title">
      <div class="container">
        <div class="section-head reveal">
          <p class="eyebrow">Our Leadership</p>
          <h2 id="leadership-title">Five leaders guiding every lot from yard to site.</h2>
          <p>Hands-on leadership across timber procurement, sawmilling precision, contractor quotes, and on-time site delivery.</p>
        </div>
        <div class="leadership-grid">
          <article class="leader-card leader-card--lead reveal">
            <div class="leader-avatar" aria-hidden="true" data-placeholder="client">L1</div>
            <div class="leader-info">
              <span class="leader-role" data-placeholder="client">Founder &amp; Managing Partner</span>
              <h3 data-placeholder="client">Leadership Member 1</h3>
              <p data-placeholder="client">Guides yard strategy, long-standing sawmill partnerships, and quality assurance for major commercial and residential orders across North Gujarat.</p>
            </div>
          </article>
          <article class="leader-card reveal">
            <div class="leader-avatar" aria-hidden="true" data-placeholder="client">L2</div>
            <div class="leader-info">
              <span class="leader-role" data-placeholder="client">Timber Procurement Lead</span>
              <h3 data-placeholder="client">Leadership Member 2</h3>
              <p data-placeholder="client">Sources seasoned Saag, Neem, Babul, and Mango logs vetted for grain density and moisture stability.</p>
            </div>
          </article>
          <article class="leader-card reveal">
            <div class="leader-avatar" aria-hidden="true" data-placeholder="client">L3</div>
            <div class="leader-info">
              <span class="leader-role" data-placeholder="client">Sawmilling &amp; Sizing Head</span>
              <h3 data-placeholder="client">Leadership Member 3</h3>
              <p data-placeholder="client">Oversees band-saw accuracy, custom section sizing, and minimal-waste cut plans for carpenters.</p>
            </div>
          </article>
          <article class="leader-card reveal">
            <div class="leader-avatar" aria-hidden="true" data-placeholder="client">L4</div>
            <div class="leader-info">
              <span class="leader-role" data-placeholder="client">Sales &amp; Builder Relations</span>
              <h3 data-placeholder="client">Leadership Member 4</h3>
              <p data-placeholder="client">Handles contractor estimations, plywood sheet schedules, and transparent per-CFT quoting.</p>
            </div>
          </article>
          <article class="leader-card reveal">
            <div class="leader-avatar" aria-hidden="true" data-placeholder="client">L5</div>
            <div class="leader-info">
              <span class="leader-role" data-placeholder="client">Yard Dispatch &amp; Logistics</span>
              <h3 data-placeholder="client">Leadership Member 5</h3>
              <p data-placeholder="client">Coordinates loading, bundling, and on-time delivery from our Unad yard to active project sites.</p>
            </div>
          </article>
        </div>
      </div>
    </section>

```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/structure.test.mjs`
Expected: PASS (10/10 tests passing)

- [ ] **Step 5: Commit**

```powershell
git add index.html tests/structure.test.mjs
git commit -m "feat: add 5-person Our Leadership balanced grid with CSS monogram avatars"
```

---

### Task 11: Contact Us CTA, Decorative End-Grain & Footer (Microphase 11)

**Files:**
- Modify: `index.html` (`/* ANCHOR:CSS_COMPONENTS */`, `<!-- ANCHOR:MAIN_SECTIONS -->`, `<!-- ANCHOR:FOOTER -->`)
- Modify: `tests/structure.test.mjs`

**Interfaces:**
- Consumes: `.btn`, `--surface`, `--ring-light`, `--ring-mid`, `--ring-dark`, `--border`
- Produces:
  - `<section id="contact">` placed after `#leadership` with `tel:` link, `https://wa.me/` link, Unad address, hours, and `.endgrain-ornament` (`aria-hidden="true"`)
  - `<footer id="site-footer">` with sequential anchor links (`#about`, `#why`, `#how-we-work`, `#leadership`, `#contact`)
  - Explicit `data-placeholder="client"` markers on pre-Phase-13 business contact values

- [ ] **Step 1: Add failing Phase 11 test to `tests/structure.test.mjs`**

```javascript
test('Phase 11: Contact Us CTA with tel, WhatsApp, Unad address, decorative end-grain, and sequential Footer', () => {
  const html = readHtml();
  const css = extractStyle(html);

  assert.match(html, /<section\s+id="contact"/);
  assert.match(html, /href="tel:\+91\d{10}"/);
  assert.match(html, /href="https:\/\/wa\.me\/91\d{10}\?text=/);
  assert.match(html, /Unad,\s*Gujarat/i);
  assert.match(html, /class="endgrain-ornament"\s+aria-hidden="true"/);
  assert.match(html, /<footer\s+id="site-footer"[\s\S]*Shreeji Timber Mart/);

  assert.match(css, /\.endgrain-ornament\s*\{[^}]*repeating-radial-gradient/);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/structure.test.mjs`
Expected: FAIL (`<section id="contact"` missing)

- [ ] **Step 3: Implement Contact Us CTA, decorative end-grain, and Footer in `index.html`**

Insert above `/* ANCHOR:CSS_COMPONENTS */`:

```css
    /* === CONTACT US & FOOTER === */
    .contact-card {
      position: relative;
      overflow: hidden;
      display: grid;
      grid-template-columns: 1.25fr 0.75fr;
      gap: 2rem;
      padding: clamp(1.75rem, 5vw, 3.25rem);
      border-radius: var(--radius-lg);
      background: var(--surface);
      border: 1px solid var(--border);
    }
    .contact-copy { position: relative; z-index: 1; display: grid; gap: 1rem; align-content: start; }
    .contact-copy h2 { font-size: clamp(1.85rem, 3.6vw, 2.8rem); }
    .contact-actions { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 0.35rem; }
    .contact-details {
      position: relative;
      z-index: 1;
      display: grid;
      gap: 0.85rem;
      align-content: center;
      font-size: 0.95rem;
    }
    .contact-details dt {
      font-size: 0.76rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: var(--amber-ink);
    }
    .contact-details dd { margin: 0.15rem 0 0; color: var(--ink); }
    .endgrain-ornament {
      position: absolute;
      right: -70px;
      bottom: -85px;
      width: 240px;
      height: 240px;
      border-radius: 50%;
      opacity: 0.22;
      pointer-events: none;
      background: repeating-radial-gradient(
        circle at 46% 48%,
        var(--ring-light) 0 4px,
        var(--ring-mid) 4px 8px,
        var(--ring-dark) 8px 11px
      );
    }

    #site-footer {
      border-top: 1px solid var(--border);
      padding-block: 1.75rem;
      font-size: 0.88rem;
      color: var(--ink-muted);
    }
    .footer-inner {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 0.75rem 1.5rem;
      align-items: center;
    }
    .footer-links { display: flex; flex-wrap: wrap; gap: 1.25rem; }
    .footer-links a { text-decoration: none; }
    .footer-links a:hover { color: var(--ink); }

    @media (max-width: 760px) {
      .contact-card { grid-template-columns: 1fr; }
    }

```

Replace `<!-- ANCHOR:MAIN_SECTIONS -->` with:

```html
    <section id="contact" class="band" aria-labelledby="contact-title">
      <div class="container">
        <div class="contact-card reveal">
          <div class="contact-copy">
            <p class="eyebrow">Contact Us</p>
            <h2 id="contact-title">Send your wood list or visit our Unad yard.</h2>
            <p>Share sizes, species, and quantity on WhatsApp or call directly for same-day stock availability and rates.</p>
            <div class="contact-actions">
              <a class="btn btn--primary" href="tel:+919800000000" data-placeholder="client">Call +91 98000 00000</a>
              <a class="btn btn--secondary" href="https://wa.me/919800000000?text=Hello%20Shreeji%20Timber%20Mart%2C%20I%20would%20like%20a%20timber%20quote." target="_blank" rel="noopener noreferrer" data-placeholder="client">WhatsApp Quote</a>
            </div>
          </div>
          <dl class="contact-details">
            <div>
              <dt>Timber Yard Address</dt>
              <dd data-placeholder="client">Main Yard Road, Unad, Gujarat 385530</dd>
              <dd><a href="https://maps.google.com/?q=Unad,Gujarat" target="_blank" rel="noopener noreferrer" data-placeholder="client">Open in Google Maps</a></dd>
            </div>
            <div>
              <dt>Hours</dt>
              <dd data-placeholder="client">Monday – Saturday, 8:30 AM – 7:00 PM</dd>
            </div>
          </dl>
          <div class="endgrain-ornament" aria-hidden="true"></div>
        </div>
      </div>
    </section>
```

Replace `<footer id="site-footer"></footer>` with:

```html
  <footer id="site-footer">
    <div class="container footer-inner">
      <p>&copy; 2026 Shreeji Timber Mart · Unad, Gujarat</p>
      <div class="footer-links">
        <a href="#about">About Us</a>
        <a href="#why">Why Choose Us</a>
        <a href="#how-we-work">How We Work</a>
        <a href="#leadership">Our Leadership</a>
        <a href="#contact">Contact Us</a>
      </div>
    </div>
  </footer>
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/structure.test.mjs`
Expected: PASS (11/11 tests passing)

- [ ] **Step 5: Commit**

```powershell
git add index.html tests/structure.test.mjs
git commit -m "feat: add Contact Us CTA, decorative end-grain rings, and sequential footer"
```

---

### Task 12: Polish, Sequential Order Check, Reduced Motion & Weight Budget (Microphase 12)

**Files:**
- Modify: `index.html` (`/* ANCHOR:CSS_RESPONSIVE */`)
- Modify: `tests/structure.test.mjs`

**Interfaces:**
- Consumes: All keyframes (`.beam`, `.marquee-track`, `.hero-copy > *`), `.reveal`, `.btn`, `.species-card`, `.beam-tilt`, and the 8 sequential landmark/section IDs
- Produces: Complete `@media (prefers-reduced-motion: reduce)` rule block, strict sequential DOM order assertion (`header#site-nav → section#hero → section#about → section#why → section#how-we-work → section#leadership → section#contact → footer#site-footer`), GPU-only property animation check, and raw `index.html` payload check (`<= 28 KB`)

- [ ] **Step 1: Add failing Phase 12 polish & sequence test to `tests/structure.test.mjs`**

```javascript
test('Phase 12: Exact sequential section order, reduced motion suppression, GPU-only keyframes, and byte budget', () => {
  const html = readHtml();
  const css = extractStyle(html);

  const orderedSelectors = [
    '<header id="site-nav"',
    '<section id="hero"',
    '<section id="about"',
    '<section id="why"',
    '<section id="how-we-work"',
    '<section id="leadership"',
    '<section id="contact"',
    '<footer id="site-footer"'
  ];
  let prevIndex = -1;
  for (const marker of orderedSelectors) {
    const idx = html.indexOf(marker);
    assert.ok(idx > prevIndex, `Expected ${marker} to appear after previous sequential section`);
    prevIndex = idx;
  }

  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(css, /\.beam,\s*\.marquee-track,\s*\.js \.hero-copy > \*\s*\{\s*animation:\s*none/s);

  const keyframesBlocks = [...css.matchAll(/@keyframes\s+[\w-]+\s*\{([\s\S]*?)\n\s*\}/g)];
  assert.ok(keyframesBlocks.length >= 3, 'Expected hero, beam, and marquee keyframes');
  for (const [, body] of keyframesBlocks) {
    assert.doesNotMatch(body, /\b(width|height|top|left|margin|padding)\s*:/, 'Keyframes must animate only transform/opacity');
  }

  const byteSize = Buffer.byteLength(html, 'utf8');
  assert.ok(byteSize <= 28 * 1024, `index.html size ${byteSize} exceeds 28 KB budget`);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/structure.test.mjs`
Expected: FAIL (`@media (prefers-reduced-motion: reduce)` missing)

- [ ] **Step 3: Add `prefers-reduced-motion: reduce` overrides and responsive/spacing polish in `index.html`**

Replace `/* ANCHOR:CSS_RESPONSIVE */` with:

```css
    @media (prefers-reduced-motion: reduce) {
      html { scroll-behavior: auto; }
      .beam, .marquee-track, .js .hero-copy > * { animation: none; }
      .beam { transform: rotateX(-16deg) rotateY(-28deg); }
      .btn, .species-card, .beam-tilt, .js .reveal, .process-step { transition: none; }
      .js .reveal { opacity: 1; transform: none; }
    }
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/structure.test.mjs`
Expected: PASS (12/12 tests passing)

- [ ] **Step 5: Commit**

```powershell
git add index.html tests/structure.test.mjs
git commit -m "chore: verify sequential order, reduced-motion rules, GPU-only keyframes, and weight budget"
```

---

### Task 13: Real Client Content Swap & Media Integration Gate (Microphase 13)

**Files:**
- Modify: `index.html` (replace every `data-placeholder="client"` value + `.example` origin with verified client details, 5 leadership names/roles/bios/portraits, and optional WebP yard/stock `<img loading="lazy">` in `assets/*.webp`)
- Modify: `tests/structure.test.mjs`

**Interfaces:**
- Consumes: Client inputs collected in Microphase 0 (`PRD.md` §6)
- Produces: Zero `data-placeholder="client"` markers in `index.html`, verified `assets/*.webp` photos `< 150 KB` each (`loading="lazy"`, explicit `width` & `height`), and opt-in strict gate `REQUIRE_LIVE_CONTENT=1 node --test tests/structure.test.mjs`

- [ ] **Step 1: Add the Phase 13 opt-in release gate test to `tests/structure.test.mjs`**

```javascript
test('Phase 13: Real content swap gate incl. 5 leaders (enforced when REQUIRE_LIVE_CONTENT=1)', (t) => {
  if (process.env.REQUIRE_LIVE_CONTENT !== '1') {
    t.skip('Skipped until client content from PRD §6 is swapped in Phase 13');
    return;
  }

  const html = readHtml();
  assert.doesNotMatch(html, /data-placeholder="client"/, 'Placeholder client attributes remain');
  assert.doesNotMatch(html, /Leadership Member [1-5]/, 'Placeholder leader names remain');
  assert.doesNotMatch(html, /98000[\s-]*00000|9800000000/, 'Placeholder phone number remains');
  assert.doesNotMatch(html, /\.example\b/, 'Placeholder .example domain remains');

  const assetsDir = path.join(process.cwd(), 'assets');
  if (fs.existsSync(assetsDir)) {
    for (const file of fs.readdirSync(assetsDir)) {
      if (file.endsWith('.webp')) {
        const bytes = fs.statSync(path.join(assetsDir, file)).size;
        assert.ok(bytes <= 150 * 1024, `${file} is ${bytes} bytes (> 150 KB limit)`);
      }
    }
  }

  const imgs = [...html.matchAll(/<img\b([^>]*)>/gi)];
  for (const [, attrs] of imgs) {
    assert.match(attrs, /loading="lazy"/i, 'Images must declare loading="lazy"');
    assert.match(attrs, /width="\d+"/, 'Images must declare width to prevent CLS');
    assert.match(attrs, /height="\d+"/, 'Images must declare height to prevent CLS');
  }
});
```

- [ ] **Step 2: Run test to verify default test suite still skips Phase 13 pre-swap and passes**

Run: `node --test tests/structure.test.mjs`
Expected: 12 passed, 1 skipped

- [ ] **Step 3: Perform real client content & asset swap (once PRD §6 checklist is collected)**

1. Replace placeholder phone (`+919800000000`), WhatsApp URL, yard address, Google Maps / Google Business Profile URL, business hours, delivery radius, and canonical domain (`https://shreejitimbermart.example/` → live domain) across `index.html`, `robots.txt`, and `sitemap.xml`.
2. Replace the **5 leadership cards** (`Leadership Member 1`–`5`, initials `L1`–`L5`, roles, and descriptions) with the real names, designations, bios, and optional `<img loading="lazy" decoding="async" width="84" height="84">` WebP portraits (`< 150 KB` each) inside `.leader-avatar`.
3. Remove all `data-placeholder="client"` attributes once verified.
4. Convert any yard, stock, and delivery photos to WebP under `150 KB` each (`assets/yard.webp`, `assets/stock.webp`) and insert them with `loading="lazy"`, `decoding="async"`, `alt="..."`, and explicit `width` and `height` attributes. Replace the inline SVG brand mark/favicon if a custom client logo SVG/PNG is supplied.

- [ ] **Step 4: Run strict Phase 13 gate to verify zero placeholders remain**

Run: `$env:REQUIRE_LIVE_CONTENT="1"; node --test tests/structure.test.mjs; Remove-Item Env:REQUIRE_LIVE_CONTENT`
Expected: PASS (13/13 passing, 0 skipped)

- [ ] **Step 5: Commit**

```powershell
git add index.html assets tests/structure.test.mjs
git commit -m "content: swap client contact details, 5 leadership profiles, yard photos, and logo"
```

---

### Task 14: SEO, Open Graph, LocalBusiness JSON-LD, Robots & Sitemap (Microphase 14)

**Files:**
- Modify: `index.html` (`<!-- ANCHOR:HEAD_META -->`)
- Create: `robots.txt`
- Create: `sitemap.xml`
- Modify: `tests/structure.test.mjs`

**Interfaces:**
- Consumes: `readProjectFile`, `extractJsonLd` from `tests/helpers.mjs`
- Produces:
  - `<meta name="description">`, `<link rel="canonical">`, Open Graph `<meta property="og:*">`, `<script type="application/ld+json">` (`@type: "LocalBusiness"`) containing `"timber supplier Unad"` and Unad, Gujarat `PostalAddress`
  - `robots.txt` & `sitemap.xml`

- [ ] **Step 1: Add failing Phase 14 SEO test to `tests/structure.test.mjs`**

```javascript
test('Phase 14: SEO meta, Open Graph, LocalBusiness JSON-LD, robots.txt, and sitemap.xml', () => {
  const html = readHtml();
  const ld = extractJsonLd(html);

  assert.match(html, /<title>[^<]*timber supplier Unad[^<]*<\/title>/i);
  assert.match(html, /<meta\s+name="description"\s+content="[^"]*timber supplier Unad[^"]*"/i);
  assert.match(html, /<meta\s+property="og:title"/);
  assert.match(html, /<meta\s+property="og:description"/);
  assert.match(html, /<meta\s+property="og:type"\s+content="website"/);

  assert.ok(ld, 'Expected LocalBusiness JSON-LD script');
  assert.equal(ld['@type'], 'LocalBusiness');
  assert.equal(ld.name, 'Shreeji Timber Mart');
  assert.equal(ld.address.addressLocality, 'Unad');
  assert.equal(ld.address.addressRegion, 'GJ');
  assert.ok(Array.isArray(ld.sameAs) && ld.sameAs.length >= 1);

  const robots = readProjectFile('robots.txt');
  assert.match(robots, /User-agent:\s*\*/);
  assert.match(robots, /Sitemap:\s*https:\/\//);

  const sitemap = readProjectFile('sitemap.xml');
  assert.match(sitemap, /<urlset[\s\S]*<loc>https:\/\/[\s\S]*<\/urlset>/);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/structure.test.mjs`
Expected: FAIL (`<meta name="description"` or `robots.txt` missing)

- [ ] **Step 3: Add SEO tags + JSON-LD to `index.html`, and create `robots.txt` and `sitemap.xml`**

Update `<title>` and replace `<!-- ANCHOR:HEAD_META -->` in `index.html`:

```html
  <title>Shreeji Timber Mart — Reliable Timber Supplier Unad, Gujarat</title>
  <meta name="description" content="Shreeji Timber Mart is a trusted timber supplier Unad, Gujarat offering seasoned Neem, Babul, Mango, Saag (Teak), and cut-to-size plywood with local site delivery.">
  <link rel="canonical" href="https://shreejitimbermart.example/">
  <meta property="og:title" content="Shreeji Timber Mart — Timber Supplier Unad, Gujarat">
  <meta property="og:description" content="Seasoned Neem, Babul, Mango, Saag, and commercial plywood cut to size in Unad, Gujarat. Call or WhatsApp for a fast quote.">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://shreejitimbermart.example/">
  <meta name="theme-color" content="#231710">
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "Shreeji Timber Mart",
    "description": "Reliable timber supplier Unad serving builders, carpenters, and homeowners with seasoned Neem, Babul, Mango, Saag, and plywood.",
    "url": "https://shreejitimbermart.example/",
    "telephone": "+91-98000-00000",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Main Yard Road",
      "addressLocality": "Unad",
      "addressRegion": "GJ",
      "postalCode": "385530",
      "addressCountry": "IN"
    },
    "areaServed": "Unad, Gujarat",
    "openingHours": "Mo-Sa 08:30-19:00",
    "sameAs": [
      "https://maps.google.com/?q=Unad,Gujarat"
    ]
  }
  </script>
```

Create `robots.txt`:

```text
User-agent: *
Allow: /

Sitemap: https://shreejitimbermart.example/sitemap.xml
```

Create `sitemap.xml`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://shreejitimbermart.example/</loc>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/structure.test.mjs`
Expected: PASS (all structural + SEO tests passing)

- [ ] **Step 5: Commit**

```powershell
git add index.html robots.txt sitemap.xml tests/structure.test.mjs
git commit -m "feat: add SEO metadata, Open Graph, LocalBusiness JSON-LD, robots.txt, and sitemap.xml"
```

---

### Task 15: Headless Browser QA, Sequential Layout Check & Lighthouse Run (Microphase 15)

**Files:**
- Create: `tests/browser-qa.mjs`

**Interfaces:**
- Consumes: `index.html`, Node 22 (`node:http`, `globalThis.fetch`, `globalThis.WebSocket`), Chrome installed at `C:\Program Files\Google\Chrome\Application\chrome.exe`
- Verifies at runtime:
  1. Zero `console.error` or uncaught page exceptions
  2. Zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`) at `360x800` (mobile) and `1440x900` (desktop)
  3. Vertical top positions strictly follow the sequential order: `#site-nav < #hero < #about < #why < #how-we-work < #leadership < #contact < #site-footer`
  4. `#leadership` renders 5 cards where `.leader-card--lead` spans full grid width and the 4 partner cards sit aligned cleanly without orphan columns
  5. Fine-pointer mouse tilt updates `--tilt-y` on `.beam-tilt`
  6. Scroll controller updates `--scroll-progress`, adds `.is-scrolled` to `#site-nav`, drives `--p` from `0` through `>= 0.34` to `>= 0.67`, and switches `.is-active` on `.process-step` across all 3 steps
  7. Reduced-motion emulation disables keyframe animations
  8. JavaScript-disabled rendering keeps core content visible (`opacity: 1`, no `js` class on `<html>`)

- [ ] **Step 1: Write `tests/browser-qa.mjs` runtime verification script**

```javascript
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
    const target = path.join(ROOT, cleanUrl === '/' ? 'index.html' : cleanUrl);
    if (!target.startsWith(ROOT) || !fs.existsSync(target)) {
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

    const consoleErrors = cdp.events.filter(
      (e) => (e.method === 'Runtime.exceptionThrown') || (e.method === 'Runtime.consoleAPICalled' && e.params?.type === 'error')
    );
    assert.equal(consoleErrors.length, 0, `Console errors detected: ${JSON.stringify(consoleErrors)}`);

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

    // Verify scroll-driven --p and 34% / 67% step transitions in #how-we-work
    const scrollCheck = await evalJs(`(() => {
      const sec = document.getElementById('how-we-work');
      const top = sec.offsetTop;
      const range = sec.offsetHeight - window.innerHeight;
      const readState = (ratio) => {
        window.scrollTo(0, top + range * ratio);
        window.dispatchEvent(new Event('scroll'));
        return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => {
          const p = parseFloat(getComputedStyle(document.querySelector('.plank-stage')).getPropertyValue('--p'));
          const active = document.querySelector('.process-step.is-active')?.getAttribute('data-step');
          r({ p, active });
        })));
      };
      return readState(0.1).then(async (a) => [a, await readState(0.5), await readState(0.85)]);
    })()`);

    assert.equal(scrollCheck[0].active, '0');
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

    console.log('ALL BROWSER QA CHECKS PASSED');
  } finally {
    if (cdp) cdp.close();
    chrome.kill();
    server.close();
    fs.rmSync(userDataDir, { recursive: true, force: true });
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
```

- [ ] **Step 2: Run full Node structure tests + Headless Chrome QA suite**

Run: `node --test tests/structure.test.mjs; if ($?) { node tests/browser-qa.mjs }`
Expected: `12 passed, 1 skipped` (or `13 passed` after Task 13) and `ALL BROWSER QA CHECKS PASSED`

- [ ] **Step 3: Run Lighthouse mobile audit against local Python static server**

Run in terminal 1:
```powershell
python -m http.server 4173 --bind 127.0.0.1
```
Run in terminal 2:
```powershell
npx --yes lighthouse http://127.0.0.1:4173/ --only-categories=performance,accessibility,best-practices,seo --form-factor=mobile --output=json --output-path=tests/lighthouse-mobile.json --chrome-flags="--headless=new"
node -e "const r=require('./tests/lighthouse-mobile.json').categories; console.log(Object.fromEntries(Object.entries(r).map(([k,v])=>[k, Math.round(v.score*100)])));"
```
Expected: Performance `>= 90`, Accessibility `>= 95`, Best Practices `>= 95`, SEO `>= 95` (`PRD.md` §2). Remove temporary `tests/lighthouse-mobile.json` before committing.

- [ ] **Step 4: Manual visual & device checklist (`TRD.md` §7, `MICROPHASES.md` Phase 15)**

- Verify on Android Chrome, iOS Safari, desktop Chrome/Edge/Firefox across light & dark OS modes.
- Verify keyboard-only `Tab` / `Shift+Tab` traversal hits skip-link, sequential header links, hero CTAs, About Us species CTAs, 5 leadership cards, Call, WhatsApp, Maps, and footer links with clear focus rings.

- [ ] **Step 5: Commit**

```powershell
git add tests/browser-qa.mjs
git commit -m "test: add headless Chrome CDP QA suite for sequential layout, leadership grid, scroll, and no-JS"
```

---

### Task 16: Static Launch Runbook & v1.1 Extension Boundaries (Microphases 16 & 17)

**Files:**
- None (Deployment and post-launch planning reference)

**Interfaces:**
- Consumes: Finalized `index.html`, `robots.txt`, `sitemap.xml`, `assets/` (if photos/portraits added in Task 13)
- Produces: Live HTTPS deployment and verified enquiry flow

- [ ] **Step 1: Confirm production upload file list (`TRD.md` §7)**

Upload **only** the static deliverables to Netlify, Vercel, GitHub Pages, or cPanel `public_html`:
- `index.html`
- `robots.txt`
- `sitemap.xml`
- `assets/` (only if WebP photos/portraits/logo were added in Task 13)

Exclude `tests/`, `docs/`, `PRD.md`, `TRD.md`, `MICROPHASES.md`, and `.git/`.

- [ ] **Step 2: Verify live deployment (`MICROPHASES.md` Phase 16)**

1. Confirm custom domain resolves over HTTPS with valid certificate and zero mixed-content warnings.
2. Run Google Rich Results Test against live URL to confirm `LocalBusiness` JSON-LD parses cleanly.
3. Open live URL on a physical phone: tap **Call** (`tel:` opens dialer) and **WhatsApp Quote** (`wa.me` pre-fills inquiry message).
4. Add live URL to Shreeji Timber Mart's Google Business Profile.

- [ ] **Step 3: v1.1 Backlog Boundaries (`TRD.md` §8, `PRD.md` §4, `MICROPHASES.md` Phase 17)**

Keep v1 focused; defer these to separate post-launch iterations:
- Gujarati / Hindi language toggle
- Contact form endpoint (Formspree or lightweight backend)
- Dynamic product price list & Google Maps interactive embed
- Privacy-friendly analytics (Plausible or GA4)

---

## Plan Self-Review Summary

- **Sequential Order Verified:** Header (`#site-nav`) → Hero (`#hero`) → About Us (`#about`, incl. marquee + 4 species cards + plywood strip) → Why Choose Us (`#why`) → How We Work (`#how-we-work`) → Our Leadership (`#leadership`, 5 cards: 1 featured lead + 4 partners) → Contact Us (`#contact`) → Footer (`#site-footer`).
- **Spec Coverage Verified:** All sections of `PRD.md`, `TRD.md`, and Phases 0–17 of `MICROPHASES.md` map directly to Pre-Flight + Tasks 1–16.
- **Placeholder Check:** Zero `"TBD"`/`"TODO"` implementation placeholders; temporary contact & 5-leader details are concrete testable values explicitly tagged `data-placeholder="client"` and gated by Task 13 (`REQUIRE_LIVE_CONTENT=1`).
- **Interface Consistency Check:** CSS variables (`--bg`, `--surface`, `--ink`, `--amber`, `--green`, `--p`, `--tilt-x`, `--tilt-y`, `--scroll-progress`), IDs (`#site-nav`, `#scroll-progress`, `#hero`, `#about`, `#why`, `#how-we-work`, `#leadership`, `#contact`, `#site-footer`), and JS helpers (`attachTilt`, `updateScrollState`) are identical across all tasks.
