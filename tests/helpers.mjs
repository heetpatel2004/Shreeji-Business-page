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
