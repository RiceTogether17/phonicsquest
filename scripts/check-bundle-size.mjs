#!/usr/bin/env node
/**
 * Bundle-size budget check (IMPROVEMENTS.md #26).
 *
 * The app targets low-end school tablets/Chromebooks, so the eagerly loaded
 * entry and its module preloads share one budget. Lazy quest/data chunks load on
 * demand and get a looser per-chunk cap so a data bank never silently lands
 * back in the startup path.
 *
 * Run after `npm run build`:  node scripts/check-bundle-size.mjs
 * Exits non-zero when a budget is exceeded, so CI fails on regressions.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';

const ASSETS_DIR = new URL('../docs/assets/', import.meta.url).pathname;

// Minified (pre-gzip) byte budgets.
const STARTUP_BUDGET = 600 * 1024;
const LAZY_BUDGET = 450 * 1024;

// Account for the Vite entry and every module preload. Splitting a static
// dependency into its own chunk must not buy extra startup headroom.
const html = readFileSync(join(ASSETS_DIR, '..', 'index.html'), 'utf8');
const startup = new Set();
let hasEntry = false;
for (const [tag] of html.matchAll(/<(?:script|link)\b[^>]*>/gi)) {
  const entry = /^<script\b/i.test(tag) && /\btype=["']module["']/i.test(tag);
  if (!entry && !/\brel=["']modulepreload["']/i.test(tag)) continue;
  const url = tag.match(/\b(?:src|href)=["']([^"']+)["']/i)?.[1];
  if (!url) continue;
  if (entry) hasEntry = true;
  startup.add(basename(new URL(url, 'https://local.invalid').pathname));
}
if (!hasEntry) throw new Error('No built module entry in docs/index.html');
const sizeOf = (file) => statSync(join(ASSETS_DIR, file)).size;
const eagerBytes = [...startup].reduce((sum, file) => sum + sizeOf(file), 0);
let failed = false;
function check(label, bytes, limit) {
  const over = bytes > limit;
  failed ||= over;
  console.log(
    `${over ? '✗' : '✓'} ${label}  ${(bytes / 1024).toFixed(1)} KiB (budget ${limit / 1024} KiB)`,
  );
}
console.log('Bundle-size budget check');
check('Startup JS including module preloads', eagerBytes, STARTUP_BUDGET);
for (const file of readdirSync(ASSETS_DIR).sort()) {
  if (!file.endsWith('.js') || startup.has(file)) continue;
  const bytes = sizeOf(file);
  if (bytes > LAZY_BUDGET) check(file, bytes, LAZY_BUDGET);
}

if (failed) {
  console.error('\n✗ Bundle budget exceeded. If a data bank grew, split it into a lazy chunk');
  console.error('  (see src/modes/lazy.js) before raising the budget.');
  process.exit(1);
}
console.log('\n✓ All chunks within budget.');
