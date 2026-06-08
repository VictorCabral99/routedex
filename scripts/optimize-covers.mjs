// One-off: resize/convert downloaded box art in public/covers to compact webp.
// Usage: node scripts/optimize-covers.mjs
import { readdir, unlink, stat } from "node:fs/promises";
import { join, extname, basename } from "node:path";
import sharp from "sharp";

const dir = "public/covers";
const MAX_WIDTH = 480;

const files = await readdir(dir);
let before = 0;
let after = 0;

for (const file of files) {
  const ext = extname(file).toLowerCase();
  if (![".png", ".jpg", ".jpeg"].includes(ext)) continue;

  const input = join(dir, file);
  const slug = basename(file, ext);
  const output = join(dir, `${slug}.webp`);

  before += (await stat(input)).size;

  await sharp(input)
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(output);

  after += (await stat(output)).size;
  if (input !== output) await unlink(input);
  console.log(`${file} -> ${slug}.webp`);
}

const mb = (n) => (n / 1024 / 1024).toFixed(2);
console.log(`\nTotal: ${mb(before)} MB -> ${mb(after)} MB`);
