/**
 * Regenerates the PNG brand assets from the vector geometry:
 * favicon.ico, apple-touch-icon.png, icon-192/512 (+ maskable),
 * brand/northbridge-symbol-512.png (structured-data logo) and
 * brand/northbridge-social.png (1200x630 link preview image).
 * Run with: npm run brand:assets
 * Text in the social image is pre-converted to outlines in
 * src/assets/brand/og-paths.json, so no fonts are needed at build time.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const root = process.cwd();
const require = createRequire(path.join(root, 'package.json'));
const sharp = require('sharp');
const og = JSON.parse(fs.readFileSync(path.join(root, 'src/assets/brand/og-paths.json'), 'utf8'));
const pub = path.join(root, 'public');

const INK = 'M12 10h8v44h-8zM44 10h8v44h-8zM12 10h8l32 44h-8z';
const DECK = 'M5 44H10.5M21.6 44H35.1M53.4 44H59';
const symbol = (fg, deck, gold) =>
  `<path fill="${fg}" d="${INK}"/><path fill="none" stroke="${deck}" stroke-width="3" d="${DECK}"/>` +
  `<circle cx="5" cy="44" r="4" fill="${deck}"/><circle cx="59" cy="44" r="4" fill="${gold}"/>`;

// Square icon: symbol on midnight, `pad` = fraction of side left around the 64 grid.
const tile = (size, pad, radius) => {
  const inner = size * (1 - pad * 2);
  const s = inner / 64;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">` +
    `<rect width="${size}" height="${size}" rx="${radius}" fill="#081426"/>` +
    `<g transform="translate(${size * pad} ${size * pad}) scale(${s})">${symbol('#F7F9FC', '#55D6E8', '#C8A96B')}</g></svg>`;
};
const png = (svg, file, size) => sharp(Buffer.from(svg), { density: 300 }).resize(size, size).png({ compressionLevel: 9 }).toFile(file);

await png(tile(180, 0.14, 0), path.join(pub, 'apple-touch-icon.png'), 180);
await png(tile(192, 0.12, 0), path.join(pub, 'icon-192.png'), 192);
await png(tile(512, 0.12, 0), path.join(pub, 'icon-512.png'), 512);
await png(tile(512, 0.22, 0), path.join(pub, 'icon-maskable-512.png'), 512);

// Organization logo for structured data: symbol on white.
const logo = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" fill="#ffffff"/>` +
  `<g transform="translate(56 56) scale(6.25)">${symbol('#081426', '#315EFB', '#A8863F')}</g></svg>`;
await png(logo, path.join(pub, 'brand/northbridge-symbol-512.png'), 512);

// favicon.ico with 16/32/48 PNG entries.
const sizes = [16, 32, 48];
const bufs = await Promise.all(sizes.map((n) => sharp(Buffer.from(tile(n * 8, 0.08, n * 8 * 0.2)), { density: 300 }).resize(n, n).png().toBuffer()));
const header = Buffer.alloc(6); header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(sizes.length, 4);
let offset = 6 + 16 * sizes.length;
const dir = sizes.map((n, i) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(n, 0); e.writeUInt8(n, 1); e.writeUInt8(0, 2); e.writeUInt8(0, 3);
  e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6); e.writeUInt32LE(bufs[i].length, 8); e.writeUInt32LE(offset, 12);
  offset += bufs[i].length;
  return e;
});
fs.writeFileSync(path.join(pub, 'favicon.ico'), Buffer.concat([header, ...dir, ...bufs]));
fs.copyFileSync(path.join(pub, 'brand/favicon.svg'), path.join(pub, 'favicon.svg'));

// Social image 1200x630.
const W = 1200, H = 630;
const t = (p, x, y, scale, fill) => `<path transform="translate(${x} ${y}) scale(${scale})" fill="${fill}" d="${p.d}"/>`;
let grid = '';
for (let x = 0; x <= W; x += 40) grid += `M${x} 0V${H}`;
for (let y = 0; y <= H; y += 40) grid += `M0 ${y}H${W}`;
const deckY = 520, L = 250, R = 950, top = 410, C = 600;
let cables = '';
for (const x of [120, 175, 330, 420, 520]) cables += `<path d="M${L} ${top + 8}L${x} ${deckY}" stroke="#315EFB" stroke-width="2" fill="none" opacity="0.9"/>`;
for (const x of [680, 780, 870, 1025, 1080]) cables += `<path d="M${R} ${top + 8}L${x} ${deckY}" stroke="#55D6E8" stroke-width="2" fill="none" opacity="0.9"/>`;
const social = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
  <radialGradient id="glowL" cx="0.15" cy="0.9" r="0.6"><stop offset="0" stop-color="#315EFB" stop-opacity="0.35"/><stop offset="1" stop-color="#315EFB" stop-opacity="0"/></radialGradient>
  <radialGradient id="glowR" cx="0.9" cy="0.95" r="0.55"><stop offset="0" stop-color="#55D6E8" stop-opacity="0.22"/><stop offset="1" stop-color="#55D6E8" stop-opacity="0"/></radialGradient>
  <linearGradient id="deck" gradientUnits="userSpaceOnUse" x1="60" y1="0" x2="1140" y2="0"><stop offset="0" stop-color="#315EFB"/><stop offset="0.5" stop-color="#C8A96B"/><stop offset="1" stop-color="#55D6E8"/></linearGradient>
</defs>
<rect width="${W}" height="${H}" fill="#081426"/>
<rect width="${W}" height="${H}" fill="url(#glowL)"/><rect width="${W}" height="${H}" fill="url(#glowR)"/>
<path d="${grid}" stroke="#ffffff" stroke-opacity="0.04" stroke-width="1"/>
<g transform="translate(80 64) scale(1.05)">${symbol('#F7F9FC', '#55D6E8', '#C8A96B')}</g>
${t(og.word, 166, 112, 0.62, '#F7F9FC')}
${t(og.sub, 168, 140, 0.72, '#A9B6CB')}
${t(og.h1, 80, 268, 1.06, '#F7F9FC')}
${t(og.h2, 80, 350, 1.06, '#F7F9FC')}
${cables}
<path d="M${L - 9} ${top}h18v${H - top}h-18zM${R - 9} ${top}h18v${H - top}h-18z" fill="#22385C" stroke="#7F9CFF" stroke-opacity="0.4"/>
<path d="M60 ${deckY}H1140" stroke="url(#deck)" stroke-width="4"/>
<path d="M${C} ${deckY - 13}l13 13l-13 13l-13-13z" fill="#C8A96B"/>
<circle cx="${C}" cy="${deckY}" r="30" fill="#C8A96B" opacity="0.14"/>
${t(og.url, 80, 590, 1, '#A9B6CB')}
</svg>`;
await sharp(Buffer.from(social), { density: 144 }).resize(W, H).png({ compressionLevel: 9 }).toFile(path.join(pub, 'brand/northbridge-social.png'));
console.log('assets done');
