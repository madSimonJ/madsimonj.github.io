// Generates the pixel font, logo, favicons and social share image from scripts/zx-glyphs.mjs.
// Run with `npm run assets` after changing glyphs or the site name; the outputs are committed.
import fs from 'node:fs';
import path from 'node:path';
import opentype from 'opentype.js';
import sharp from 'sharp';
import { glyphs, aliases, runs, textToRects } from './zx-glyphs.mjs';

const root = path.resolve(import.meta.dirname, '..');
const pub = (...p) => path.join(root, 'public', ...p);
fs.mkdirSync(pub('fonts'), { recursive: true });

// ---------- Font ----------
const PX = 128; // font units per pixel; 8 px = 1024 units = 1em
const glyphFor = (name, unicode, rows) => {
  const p = new opentype.Path();
  for (const r of runs(rows)) {
    const x0 = r.x * PX, x1 = (r.x + r.w) * PX;
    const yTop = (7 - r.y) * PX, yBottom = (6 - r.y) * PX;
    p.moveTo(x0, yBottom); p.lineTo(x1, yBottom); p.lineTo(x1, yTop); p.lineTo(x0, yTop); p.close();
  }
  return new opentype.Glyph({ name, unicode, advanceWidth: 8 * PX, path: p });
};

const fontGlyphs = [new opentype.Glyph({ name: '.notdef', advanceWidth: 8 * PX, path: new opentype.Path() })];
const seen = new Set();
for (const [ch, rows] of Object.entries(glyphs)) {
  const code = ch.codePointAt(0);
  seen.add(code);
  fontGlyphs.push(glyphFor(`uni${code.toString(16).toUpperCase().padStart(4, '0')}`, code, rows));
}
for (const [ch, target] of Object.entries(aliases)) {
  const code = ch.codePointAt(0);
  if (!seen.has(code)) fontGlyphs.push(glyphFor(`uni${code.toString(16).toUpperCase().padStart(4, '0')}`, code, glyphs[target]));
}
const font = new opentype.Font({
  familyName: 'Mollycode ZX', styleName: 'Regular', unitsPerEm: 8 * PX,
  ascender: 7 * PX, descender: -1 * PX, glyphs: fontGlyphs,
  copyright: 'Original 8x8 pixel artwork for Mollycode', designer: 'Mollycode',
});
fs.writeFileSync(pub('fonts', 'mollycode-zx.otf'), Buffer.from(font.toArrayBuffer()));

// ---------- Logo ----------
const STRIPES = ['#FF0000', '#FFFF00', '#00FF00', '#00FFFF'];
const stripes = (x, y, h, w, slant) => STRIPES.map((c, i) => {
  const bl = x + i * w, tl = bl + slant;
  return `<polygon fill="${c}" points="${bl},${y + h} ${bl + w},${y + h} ${tl + w},${y} ${tl},${y}"/>`;
}).join('');

const S = 4; // logo pixel scale
const text = textToRects('MOLLYCODE', 0, 0, S);
const stripeW = 4 * 12 + 16;
const logoW = stripeW + 12 + text.width;
const logo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${logoW} ${8 * S}" width="${logoW}" height="${8 * S}" role="img" aria-label="Mollycode">
${stripes(0, S, 6 * S, 12, 16)}
<g fill="#FFFFFF" transform="translate(${stripeW + 12} 0)">${text.rects}</g>
</svg>`;
fs.writeFileSync(pub('logo.svg'), logo);

// ---------- Icons ----------
const iconSvg = (size, pad) => {
  const inner = size - pad * 2;
  const w = inner / 5.2, slant = inner * 0.32;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
<rect width="${size}" height="${size}" fill="#000000"/>
${stripes(pad + (inner - (4 * w + slant)) / 2, pad + inner * 0.12, inner * 0.76, w, slant)}
</svg>`;
};
fs.writeFileSync(pub('favicon.svg'), iconSvg(64, 6));
await sharp(Buffer.from(iconSvg(180, 18))).png().toFile(pub('apple-touch-icon.png'));
await sharp(Buffer.from(iconSvg(192, 20))).png().toFile(pub('icon-192.png'));
await sharp(Buffer.from(iconSvg(512, 56))).png().toFile(pub('icon-512.png'));
await sharp(Buffer.from(iconSvg(32, 2))).png().toFile(pub('favicon-32.png'));

// ---------- Social share image (1200x630) ----------
const title = textToRects('MOLLYCODE', 0, 0, 12);
const name = textToRects('Molly Painter', 0, 0, 5);
const tag = textToRects('Because good code is art.', 0, 0, 4);
const og = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
<rect width="1200" height="630" fill="#0000D7"/>
<rect x="40" y="40" width="1120" height="550" fill="#000000"/>
${stripes(900, 340, 200, 48, 64)}
<g fill="#FFFFFF" transform="translate(100 150)">${title.rects}</g>
<g fill="#FFFF00" transform="translate(104 290)">${name.rects}</g>
<g fill="#00FFFF" transform="translate(104 360)">${tag.rects}</g>
</svg>`;
await sharp(Buffer.from(og)).png().toFile(pub('og-image.png'));

console.log('Assets written to public/');
