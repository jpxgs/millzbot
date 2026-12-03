import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Script } from 'node:vm';

const host = 'https://millzbot.vercel.app';
const sitemap = readFileSync('dist/sitemap.xml', 'utf8');
const routes = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]));
assert(routes.length > 0);
const titles = new Set(), descriptions = new Set();
for (const url of routes) {
  const path = url.pathname;
  assert.equal(url.origin, host);
  const page = readFileSync(join('dist', path.slice(1), 'index.html'), 'utf8');
  const title = page.match(/<title>([^<]+)<\/title>/)[1];
  const description = page.match(/<meta name="description" content="([^"]+)"/)[1];
  assert(!titles.has(title), 'Duplicate title: '+path);
  assert(!descriptions.has(description), 'Duplicate description: '+path);
  titles.add(title); descriptions.add(description);
  assert(page.includes('<link rel="canonical" href="'+url.href+'">'), 'Wrong canonical: '+path);
  assert(page.includes('<meta property="og:url" content="'+url.href+'">'));
  assert.deepEqual([...page.matchAll(/<section data-p="([^"]+)" class="on">/g)].map(m => m[1]), [path]);
  const links = [...page.matchAll(/href=(["'])(\/(?!\/)[^"'#?]*)(?:[?#]([^"']*))?\1/g)];
  for (const [, , target] of links) assert(routes.some(r => r.pathname === target), 'Unlisted link: '+target);
}
const home = readFileSync('dist/index.html', 'utf8');
assert(home.match(/<title>Millzbot \| /));
assert(home.match(/<meta name="description" content="Millzbot \(#millzbot\)/));
const schemas = [...home.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)].flatMap(m => JSON.parse(m[1])['@graph']);
assert(schemas.some(o => o['@type'] === 'WebSite' && o.name === 'Millzbot' && o.alternateName === '#millzbot'));
for (const m of home.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Script(m[1]);
assert.match(readFileSync('dist/404.html', 'utf8'), /noindex/);
assert.match(readFileSync('dist/robots.txt', 'utf8'), /Sitemap: https:\/\/millzbot.vercel.app\/sitemap.xml/);
assert(readFileSync('dist/llms.txt','utf8').startsWith('# Millzbot\n'));
console.log('Verified '+routes.length+' unique raw-HTML titles/descriptions, canonicals, initial views and internal route links; script syntax, brand markup and crawler files passed.');
