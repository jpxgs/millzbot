import assert from 'node:assert/strict';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const sitemap = readFileSync('dist/sitemap.xml', 'utf8');
const paths = [...sitemap.matchAll(/<loc>https:\/\/millzbot\.vercel\.app([^<]+)<\/loc>/g)].map(m => m[1]);
assert(paths.includes('/') && paths.includes('/about/'), 'Build Millzbot first');

const routes = [];
for (const path of paths) {
  assert.match(path, /^\/(?:[a-z0-9-]+\/)*$/);
  if (path !== '/') routes.push({ src: '^'+path.slice(0,-1)+'$', headers: { Location: path }, status: 308 });
  routes.push({ src: '^'+path+'$', dest: path+'index.html' });
}
routes.push({ handle: 'filesystem' }, { src: '^/.*$', dest: '/404.html', status: 404 });

const output = '.vercel/output';
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
cpSync('dist', output+'/static', { recursive: true });
writeFileSync(output+'/config.json', JSON.stringify({ version: 3, routes }));
console.log('Packaged '+paths.length+' canonical Millzbot routes for Vercel');
