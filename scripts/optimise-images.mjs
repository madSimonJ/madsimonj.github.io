// Shrinks large images in /content so pages load quickly, especially on phones.
// Resizes anything wider than 1600px and re-compresses it, keeping the same file name and format.
// A file is only replaced when that saves at least 15%, so running it again leaves already-optimised files alone:
//   npm run optimise-images
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..', 'content');
const MAX_WIDTH = 1600;
const MIN_BYTES = 150 * 1024; // leave small files alone

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);

let saved = 0;
for (const file of walk(root)) {
  const ext = path.extname(file).toLowerCase();
  if (!['.png', '.jpg', '.jpeg', '.webp'].includes(ext)) continue;
  const before = fs.statSync(file).size;
  if (before < MIN_BYTES) continue;

  let img = sharp(fs.readFileSync(file), { animated: ext === '.webp' }).rotate();
  const meta = await img.metadata();
  if ((meta.width ?? 0) > MAX_WIDTH) img = img.resize({ width: MAX_WIDTH, withoutEnlargement: true });
  if (ext === '.png') img = img.png({ compressionLevel: 9, palette: true, quality: 90, effort: 10 });
  else if (ext === '.webp') img = img.webp({ quality: 80, effort: 6 });
  else img = img.jpeg({ quality: 82, mozjpeg: true });

  const out = await img.toBuffer();
  if (out.length < before * 0.85) { // only worth it for a real saving; avoids re-compressing the same file each run
    fs.writeFileSync(file, out);
    saved += before - out.length;
    console.log(`${path.relative(root, file)}: ${(before / 1024).toFixed(0)} KB -> ${(out.length / 1024).toFixed(0)} KB`);
  }
}
console.log(`Saved ${(saved / 1024 / 1024).toFixed(1)} MB`);
