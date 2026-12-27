#!/usr/bin/env node
/**
 * Verify generated SEO indexes against content/articles before deployment.
 * Drafts and unpublished Markdown files are excluded by the publishing parser.
 */
import fs from 'node:fs';
import path from 'node:path';
import {loadAllArticles} from './lib/content.js';
import {RSS_ITEM_COUNT, SITE_URL} from './lib/config.js';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const articles=loadAllArticles();
const sourceSlugs=new Set(articles.map(a=>a.slug));
assert(sourceSlugs.size>0,'No published articles');
for(const a of articles){
  assert.equal(path.basename(a.sourceFile),a.slug+'.md');
  assert.equal(a.author,'Kalyan Kumar R',a.slug);
}
function read(file) {
  const full = path.join(ROOT, file);
  if (!fs.existsSync(full)) throw new Error(`Missing generated file: ${file}`);
  return fs.readFileSync(full, 'utf8');
}

function slugFromUrl(value) {
  try {
    const pathname = new URL(value, 'https://financehub-india.vercel.app').pathname;
    if (!pathname.startsWith('/articles/')) return null;
    return pathname.split('/').filter(Boolean).at(-1).replace(/\.html$/, '');
  } catch {
    return null;
  }
}

function compare(label, actualSlugs, { requireAll = true } = {}) {
  const actual = new Set(actualSlugs.filter(Boolean));
  const stale = [...actual].filter((slug) => !sourceSlugs.has(slug)).sort();
  const missing = requireAll
    ? [...sourceSlugs].filter((slug) => !actual.has(slug)).sort()
    : [];
  if (stale.length || missing.length) {
    console.error(`✖ ${label}: ${stale.length} stale, ${missing.length} missing`);
    if (stale.length) console.error(`  Stale: ${stale.join(', ')}`);
    if (missing.length) console.error(`  Missing: ${missing.join(', ')}`);
    return false;
  }
  console.log(`✔ ${label}: ${actual.size} current article URL(s), no stale entries`);
  return true;
}

let ok = true;
try {
  ok=compare('articles',fs.readdirSync(path.join(ROOT,'articles')).filter(s=>s.endsWith('.html')).map(s=>s.slice(0,-5))) && ok;
  const search = JSON.parse(read('search.json'));
  if (!Array.isArray(search)) throw new Error('search.json must contain an array');
  ok = compare('search.json', search.map((item) => slugFromUrl(item.url))) && ok;

  assert.equal(search.length,sourceSlugs.size);
  assert(search.every(i=>i.url==='/articles/'+slugFromUrl(i.url)),'Invalid search URL');
  const sitemap = read('sitemap.xml');
  const sitemapLocs = [...sitemap.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)].map((m) => m[1]);
  ok = compare('sitemap.xml', sitemapLocs.map(slugFromUrl)) && ok;

  assert.equal(new Set(sitemapLocs).size,sitemapLocs.length,'Duplicate sitemap URLs');
  assert(sitemapLocs.every(u=>u.startsWith(SITE_URL+'/')&&!u.endsWith('.html')),'Noncanonical sitemap link');
  const rss = read('rss.xml');
  const rssLinks = [...rss.matchAll(/<link>\s*([^<]+)\s*<\/link>/g)].map((m) => m[1]);
  ok = compare('rss.xml', rssLinks.map(slugFromUrl), { requireAll: false }) && ok;

  const expectedFeed=articles.slice(0,RSS_ITEM_COUNT).map(a=>SITE_URL+'/articles/'+a.slug);
  assert.deepEqual(rssLinks.slice(1),expectedFeed,'RSS list differs from published articles');
  const vercel = JSON.parse(read('vercel.json'));
  for (const rule of vercel.redirects ?? []) {
    const destination = slugFromUrl(rule.destination);
    if (destination && !sourceSlugs.has(destination)) {
      console.error(`✖ Redirect destination has no source article: ${rule.destination}`);
      ok = false;
    }
  }
  if (ok) console.log(`✔ Redirect destinations resolve to current article sources`);
} catch (error) {
  console.error(`✖ Generated-file check could not complete: ${error.message}`);
  process.exitCode = 1;
}

if (!ok) process.exitCode = 1;
