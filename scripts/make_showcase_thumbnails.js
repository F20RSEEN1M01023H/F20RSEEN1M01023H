/*
  Makes neat 16:10 thumbnails from the tall screenshots in the "showcase" folder.
  This is the Node.js version (no Python needed).

  Run from your repo folder:
    npm install sharp --no-save
    node scripts/make-showcase-thumbnails.js
*/
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const REPO_DIR = path.resolve(__dirname, '..');
const SRC_DIR = path.join(REPO_DIR, 'showcase');
const OUT_DIR = path.join(SRC_DIR, 'thumbs');
const RATIO = 16 / 10; // width : height
const OUT_WIDTH = 800; // thumbnail width in pixels
const EXTS = ['.png', '.jpg', '.jpeg', '.webp'];

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const files = fs
    .readdirSync(SRC_DIR)
    .filter((f) => EXTS.includes(path.extname(f).toLowerCase()))
    .filter((f) => fs.statSync(path.join(SRC_DIR, f)).isFile())
    .sort();

  let count = 0;
  for (const name of files) {
    const input = path.join(SRC_DIR, name);
    const { width, height } = await sharp(input).metadata();
    const cropH = Math.min(height, Math.floor(width / RATIO)); // keep the top of the page
    await sharp(input)
      .extract({ left: 0, top: 0, width, height: cropH })
      .resize({ width: OUT_WIDTH })
      .toFile(path.join(OUT_DIR, name));
    console.log('Saved: showcase/thumbs/' + name);
    count++;
  }
  console.log(`Done. ${count} thumbnail(s) created.`);
}

main().catch((err) => {
  console.error('Error:', err.message);
  process.exit(1);
});
