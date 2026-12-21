// tests/structure.test.mjs
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import { readProjectFile, readHtml, extractStyle, extractScript, extractJsonLd } from './helpers.mjs';

test('Phase 1: Foundation markup, fonts, tokens, light/dark themes, and focus styles', () => {
  const html = readHtml();
  const css = extractStyle(html);
  const js = extractScript(html);

  assert.match(html, /<!doctype html>/i);
  assert.match(html, /<html\s+lang="en">/i);
  assert.match(html, /fonts\.googleapis\.com.*family=Inter:/i);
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

  assert.match(css, /color-scheme:\s*light/);
  assert.match(css, /--bg:\s*#FFFFFF/i);
  assert.match(css, /--green:\s*#166534/i);
  assert.doesNotMatch(css, /prefers-color-scheme:\s*dark/);
  assert.match(css, /:focus-visible\s*\{[^}]*outline:/);
});

test('Phase 2: Header sticky nav, sequential anchors, progress bar scaleX, and single passive scroll handler', () => {
  const html = readHtml();
  const css = extractStyle(html);
  const js = extractScript(html);

  assert.match(html, /id="scroll-progress"/);
  assert.match(html, /<nav\s+aria-label="Primary"/);
  assert.match(html, /href="#about"[\s\S]*href="#why"[\s\S]*href="#how-we-work"[\s\S]*href="#leadership"[\s\S]*href="#branches"[\s\S]*href="#faq"/);
  assert.match(html, /href="#contact"[^>]*>Get a quote</i);

  assert.match(css, /\.scroll-progress\s*\{[^}]*scaleX\(var\(--scroll-progress\)\)/);
  assert.match(css, /#site-nav\.is-scrolled::before/);

  const scrollListeners = js.match(/addEventListener\(['"]scroll['"]/g) || [];
  assert.equal(scrollListeners.length, 1, 'Expected exactly one scroll listener');
  assert.match(js, /\{\s*passive:\s*true\s*\}/);
  assert.match(js, /requestAnimationFrame\(updateScrollState\)/);
});

test('Phase 3: Hero headline, dual CTAs, load-in animation, ambient glow, and single-screen height', () => {
  const html = readHtml();
  const css = extractStyle(html);

  assert.match(html, /<section\s+id="hero"/);
  assert.match(html, /<h1\b[^>]*>[\s\S]*Unad[\s\S]*<\/h1>/i);
  assert.match(html, /class="btn btn--primary"[^>]*href="#contact"/);
  assert.match(html, /class="btn btn--secondary"[^>]*href="#about"/);
  assert.match(html, /class="hero-stage"/);

  assert.match(css, /#hero\s*\{[^}]*min-height:\s*calc\(100svh - var\(--nav-h\)\)/);
  assert.match(css, /\.hero-copy h1\s*\{[^}]*clamp\(1\.85rem,\s*3\.4vw,\s*2\.85rem\)/);
  assert.match(css, /\.hero-glow\b/);
  assert.match(css, /@keyframes hero-rise/);
});

test('Phase 4: Hero architectural bento showcase with precision SVG, swatch strip, floating badge, and sub-cards', () => {
  const html = readHtml();
  const css = extractStyle(html);

  assert.match(html, /class="hero-showcase"/);
  assert.match(html, /class="hero-visual-panel"/);
  assert.match(html, /class="hero-arch-svg"/);
  assert.match(html, /class="hero-float-tag"/);
  const bentoCards = html.match(/class="hero-bento-card"/g) || [];
  assert.equal(bentoCards.length, 2, 'Expected 2 hero bento specification cards');

  assert.match(css, /\.hero-showcase\s*\{[^}]*transform-style:\s*preserve-3d/s);
  assert.match(css, /backdrop-filter:\s*blur\(/);
  assert.match(css, /@keyframes hero-float/);
});

test('Phase 5: Hero stage mouse tilt helper gated on fine pointer and reduced motion', () => {
  const html = readHtml();
  const js = extractScript(html);

  assert.match(js, /function attachTilt\(triggerEl,\s*targetEl,\s*maxDeg\)/);
  assert.match(js, /if\s*\(prefersReducedMotion\s*\|\|\s*!isFinePointer\s*\|\|\s*!triggerEl\s*\|\|\s*!targetEl\)\s*return/);
  assert.match(js, /--tilt-x/);
  assert.match(js, /--tilt-y/);
  assert.match(js, /mouseleave/);
  assert.match(js, /attachTilt\(document\.querySelector\('\.hero-stage'\),\s*document\.querySelector\('\.hero-showcase'\),\s*6\)/);
});

test('Phase 6: About Us overview, yard stats, and seamless species marquee inside #about', () => {
  const html = readHtml();
  const css = extractStyle(html);

  assert.match(html, /<section\s+id="about"/);
  assert.match(html, /class="[^"]*\babout-grid\b[^"]*"/);
  assert.match(html, /class="about-stats"/);
  assert.match(html, /Direct Order Transport/);
  assert.match(html, /All Load Sizes Covered/);
  assert.match(html, /class="marquee-band"/);
  const groups = html.match(/class="marquee-group"/g) || [];
  assert.equal(groups.length, 2, 'Marquee requires two identical tracks for seamless loop');
  assert.match(html, /class="marquee-group"[^>]*aria-hidden="true"/);

  assert.match(css, /@keyframes marquee-scroll/);
  assert.match(css, /translate3d\(-50%,\s*0,\s*0\)/);
});

test('Phase 7: 4 species cards (Saag, Neem, Babul, Mango), Plywood note, swatches, tilt, and IntersectionObserver inside #about', () => {
  const html = readHtml();
  const css = extractStyle(html);
  const js = extractScript(html);

  const aboutMatch = html.match(/<section\s+id="about"[\s\S]*?<\/section>/);
  assert.ok(aboutMatch, 'Expected #about section');
  const aboutHtml = aboutMatch[0];

  const cards = aboutHtml.match(/class="species-card\s+reveal"[^>]*data-tilt/g) || [];
  assert.equal(cards.length, 4, 'Expected 4 tilt-enabled species cards inside #about');
  for (const name of ['Saag', 'Neem', 'Babul', 'Mango', 'Commercial &amp; Marine Wood']) {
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

test('Phase 10: Our Leadership 2-tier layout (centered Founder + 2x2 Next Generation grid ordered by position)', () => {
  const html = readHtml();
  const css = extractStyle(html);

  const sectionMatch = html.match(/<section\s+id="leadership"[\s\S]*?<\/section>/);
  assert.ok(sectionMatch, 'Expected #leadership section');
  const secHtml = sectionMatch[0];

  const cards = secHtml.match(/class="leader-card[^"]*reveal"/g) || [];
  assert.equal(cards.length, 5, 'Expected exactly 5 leadership cards');
  assert.match(secHtml, /class="leader-card leader-card--lead reveal"/);
  assert.match(secHtml, /The Next Generation/);

  const avatars = secHtml.match(/class="leader-avatar"/g) || [];
  assert.equal(avatars.length, 5, 'Expected 5 leader avatars');
  assert.match(secHtml, /<img[^>]*src="images\/dada\.jpeg"/);

  const orderedNames = [
    'Mr. Virjibhai Devjibhai Nakrani',
    'Mr. Vipulbhai Virjibhai Nakrani',
    'Mr. Dharmendrabhai Virjibhai Nakrani',
    'Mr. Vishnubhai Virjibhai Nakrani',
    'Mr. Tulsidas Virjibhai Nakrani'
  ];
  let prevIdx = -1;
  for (const name of orderedNames) {
    const idx = secHtml.indexOf(name);
    assert.ok(idx > prevIdx, `Expected ${name} in position order inside #leadership`);
    prevIdx = idx;
  }

  assert.match(css, /\.leadership-grid\s*\{[^}]*grid-template-columns:\s*repeat\(2,/);
  assert.match(css, /\.leader-card--lead\s*\{[^}]*margin-inline:\s*auto/);
});

test('Phase 10b: Our Branches section with 4 Mehsana district branches and illustrations', () => {
  const html = readHtml();
  const css = extractStyle(html);

  const sectionMatch = html.match(/<section\s+id="branches"[\s\S]*?<\/section>/);
  assert.ok(sectionMatch, 'Expected #branches section');
  const secHtml = sectionMatch[0];

  const cards = secHtml.match(/class="branch-card[^"]*reveal"/g) || [];
  assert.equal(cards.length, 4, 'Expected 4 branch cards');

  for (const text of [
    'Shreeji Timber Mart',
    'Unad',
    'Headquarter',
    'Shreeji Woods',
    'Khanpur',
    'Shreeji Wood Industries',
    'Sipor',
    'Umiya Wood Industries',
    'Kheralu GIDC',
    'Mehsana'
  ]) {
    assert.ok(secHtml.toLowerCase().includes(text.toLowerCase()), `#branches must include ${text}`);
  }

  assert.match(css, /\.branches-grid\s*\{[^}]*grid-template-columns:\s*repeat\(2,/);
  assert.match(css, /\.branch-media\b/);

  const branchInfos = [...secHtml.matchAll(/<div class="branch-info">([\s\S]*?)<\/div>/g)];
  assert.equal(branchInfos.length, 4, 'Expected 4 .branch-info blocks');
  for (const [, info] of branchInfos) {
    const pCount = (info.match(/<p\b/g) || []).length;
    assert.equal(pCount, 1, 'Each branch card should keep only the location paragraph');
    assert.match(info, /<p class="branch-loc">/);
  }
});

test('Phase 10c: FAQ section with 5 native accordion items between Branches and Contact', () => {
  const html = readHtml();
  const css = extractStyle(html);

  const faqMatch = html.match(/<section\s+id="faq"[\s\S]*?<\/section>/);
  assert.ok(faqMatch, 'Expected #faq section');
  const faqHtml = faqMatch[0];

  const items = faqHtml.match(/<details\s+class="faq-item[^"]*"/g) || [];
  assert.equal(items.length, 5, 'Expected 5 FAQ accordion items');
  assert.match(faqHtml, /Thursday/i);
  assert.match(faqHtml, /delivery|transport/i);
  assert.match(css, /\.faq-list\b/);
  assert.match(css, /\.faq-item\[open\]/);
});

test('Phase 11: Contact Us CTA with tel, WhatsApp, Unad address, decorative end-grain, and sequential Footer', () => {
  const html = readHtml();
  const css = extractStyle(html);
  const js = extractScript(html);

  assert.match(html, /<section\s+id="contact"/);
  assert.match(html, /href="tel:\+91\d{10}"/);
  assert.match(html, /href="https:\/\/wa\.me\/91\d{10}\?text=/);
  assert.match(html, /Unad,\s*Gujarat/i);
  assert.match(html, /Thursday:\s*Closed\s*\(Holiday\)/i);
  assert.match(html, /class="endgrain-ornament"\s+aria-hidden="true"/);
  assert.match(html, /<footer\s+id="site-footer"[\s\S]*Shreeji Timber Mart/);
  assert.match(html, /<footer\s+id="site-footer"[\s\S]*Developed by[\s\S]*Shreeji Softech/);
  assert.match(html, /class="whatsapp-fab"[^>]*href="https:\/\/wa\.me\/91\d{10}\?text=/);
  assert.match(html, /class="whatsapp-fab"[^>]*aria-label=/);

  assert.match(css, /\.endgrain-ornament\s*\{[^}]*repeating-radial-gradient/);
  assert.match(css, /\.whatsapp-fab\s*\{[^}]*position:\s*fixed[^}]*border-radius:\s*50%/s);
  assert.doesNotMatch(html, /whatsapp-fab-label/);
  assert.match(html, /id="scroll-toggle"[^>]*class="scroll-fab"/);
  assert.match(css, /\.scroll-fab\s*\{[^}]*position:\s*fixed[^}]*border-radius:\s*50%/s);
  assert.match(css, /\.scroll-fab\.is-up\s+svg/);
  assert.match(js, /scrollToggleBtn/);
});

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
    '<section id="branches"',
    '<section id="faq"',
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
  assert.match(css, /\.hero-showcase,\s*\.marquee-track,\s*\.js \.hero-copy\s*>\s*\*\s*\{\s*animation:\s*none/s);
  assert.match(css, /--reveal-delay/);
  assert.match(css, /--hero-p/);
  assert.match(css, /\.nav-links a::after/);
  assert.match(extractScript(html), /--hero-p/);

  const keyframesBlocks = [...css.matchAll(/@keyframes\s+[\w-]+\s*\{([\s\S]*?)\n\s*\}/g)];
  assert.ok(keyframesBlocks.length >= 3, 'Expected hero, beam, and marquee keyframes');
  for (const [, body] of keyframesBlocks) {
    assert.doesNotMatch(body, /\b(width|height|top|left|margin|padding)\s*:/, 'Keyframes must animate only transform/opacity');
  }

  const byteSize = Buffer.byteLength(html, 'utf8');
  assert.ok(byteSize <= 76 * 1024, `index.html size ${byteSize} exceeds 76 KB budget`);
  const gzipSize = zlib.gzipSync(html).length;
  assert.ok(gzipSize <= 16 * 1024, `index.html gzipped size ${gzipSize} exceeds 16 KB budget`);
});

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
  assert.doesNotMatch(html, /Main Yard Road/, 'Placeholder street address remains');
  assert.doesNotMatch(readProjectFile('robots.txt'), /\.example\b/, 'Placeholder .example domain remains in robots.txt');
  assert.doesNotMatch(readProjectFile('sitemap.xml'), /\.example\b/, 'Placeholder .example domain remains in sitemap.xml');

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
  assert.match(ld.openingHours, /Mo-We,\s*Fr-Su/);
  assert.ok(Array.isArray(ld.sameAs) && ld.sameAs.length >= 1);

  const robots = readProjectFile('robots.txt');
  assert.match(robots, /User-agent:\s*\*/);
  assert.match(robots, /Sitemap:\s*https:\/\//);

  const sitemap = readProjectFile('sitemap.xml');
  assert.match(sitemap, /<urlset[\s\S]*<loc>https:\/\/[\s\S]*<\/urlset>/);
});
