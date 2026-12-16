/**
 * Checks the built site (run `npm run build` first): every internal link and
 * asset reference in dist/*.html must resolve to a built file, and every
 * in-page #anchor must exist on its target page. Inline scripts must be allowed
 * by the Content-Security-Policy in vercel.json. Run with: npm run test:links
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve('dist');
const pages = [];
const walk = (dir) => {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p);
    else if (f.name.endsWith('.html')) pages.push(p);
  }
};
walk(dist);

const ids = new Map();
const htmlFor = (urlPath) => {
  const clean = urlPath.replace(/\/$/, '') || '/index';
  const candidates = [path.join(dist, clean + '.html'), path.join(dist, clean, 'index.html'), path.join(dist, clean)];
  return candidates.find((c) => fs.existsSync(c) && fs.statSync(c).isFile());
};
const idsOf = (file) => {
  if (!ids.has(file)) {
    const html = fs.readFileSync(file, 'utf8');
    ids.set(file, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  }
  return ids.get(file);
};

const csp = fs.readFileSync('vercel.json', 'utf8');
const problems = [];
let checked = 0;
for (const page of pages) {
  const html = fs.readFileSync(page, 'utf8');
  const rel = '/' + path.relative(dist, page).replace(/\.html$/, '').replace(/index$/, '');
  for (const [, attrs, code] of html.matchAll(/<script(?![^>]*\ssrc=)([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (attrs.includes('application/ld+json')) continue;
    const hash = `'sha256-${crypto.createHash('sha256').update(code).digest('base64')}'`;
    if (!csp.includes(hash)) problems.push(`${rel}: inline script is blocked by the Content-Security-Policy; add ${hash} to script-src in vercel.json`);
  }
  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const raw = m[1].replace(/&amp;/g, '&');
    if (/^(mailto:|tel:|https?:|data:)/.test(raw)) {
      if (raw.startsWith('mailto:') && !/^mailto:(client|career)@northbridge\.fit(\?|$)/.test(raw)) problems.push(`${rel}: unexpected mailto ${raw.slice(0, 60)}`);
      continue;
    }
    checked++;
    const [beforeHash, hash] = raw.split('#');
    const urlPath = beforeHash.split('?')[0];
    const target = urlPath ? htmlFor(urlPath) : page;
    if (!target) { problems.push(`${rel}: broken link ${raw}`); continue; }
    if (hash && target.endsWith('.html') && !idsOf(target).has(hash) && hash !== 'top') {
      const tabHash = fs.readFileSync(target, 'utf8').includes(`data-hash="${hash}"`);
      if (!tabHash) problems.push(`${rel}: missing anchor #${hash} on ${path.relative(dist, target)}`);
    }
  }
}
console.log(`${pages.length} pages, ${checked} internal references checked`);
if (problems.length) {
  console.log(problems.join('\n'));
  process.exit(1);
}
console.log('No broken internal links or anchors.');
