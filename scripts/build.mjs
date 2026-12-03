import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const origin = 'https://millzbot.vercel.app';
const source = readFileSync('index.html', 'utf8');
const routes = [...source.matchAll(/<section data-p="([^"]+)">/g)].map(match => match[1]);
const metadata = JSON.parse(source.match(/var M=(\{[^\n]+?\});function __ytSrc/)[1]);
assert.deepEqual([...routes].sort(), Object.keys(metadata).sort(), 'Each route needs one metadata record');
assert.equal(new Set(routes).size, routes.length);
assert.equal(new Set(Object.values(metadata).map(([title]) => title)).size, routes.length);
const html = value => value.replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));
function replaceOne(input, pattern, callback) {
  assert(pattern.test(input), "Missing expected markup: "+pattern);
  return input.replace(pattern, callback);
}
function meta(input, selector, content) {
  return replaceOne(input, new RegExp('(<meta '+selector+' content=")[^"]*(")'), (_, start, end) => start+html(content)+end);
}
function output(path, content) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
}

for (const path of routes) {
  assert.match(path, /^\/(?:[a-z0-9-]+\/)*$/);
  const [title, description] = metadata[path];
  let page = replaceOne(source, /<title>[^<]*<\/title>/, () => '<title>'+html(title)+'</title>');
  page = replaceOne(page, /(<link rel="canonical" href=")[^"]*(")/, (_, start, end) => start+origin+path+end);
  for (const name of ['property="og:title"', 'name="twitter:title"']) page = meta(page, name, title);
  for (const name of ['name="description"', 'property="og:description"', 'name="twitter:description"']) page = meta(page, name, description);
  page = meta(page, 'property="og:url"', origin+path);
  const section = '<section data-p="'+path+'">';
  assert.equal(page.split(section).length, 2);
  page = page.replace(/<section data-p="([^"]+)">/g, (_, route) =>
    '<section data-p="'+route+'"'+(route === path ? ' class="on"' : ' hidden')+'>');
  output(join('dist', path.slice(1), 'index.html'), page);
}
const notFound = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | Millzbot</title><style>body{background:#f4f1ea;color:#141210;font:1rem system-ui;margin:clamp(2rem,8vw,6rem)}a{color:inherit}</style></head><body><main><h1>Page not found.</h1><p><a href="/">Return to Millzbot</a></p></main></body></html>\n`;
output('dist/404.html', notFound);
for (const name of ['robots.txt', 'sitemap.xml', 'llms.txt']) copyFileSync(name, join('dist', name));
console.log('Built '+routes.length+' static Millzbot routes');
