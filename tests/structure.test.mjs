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
