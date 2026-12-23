const assert = require('node:assert/strict');
const { existsSync, readFileSync, readdirSync } = require('node:fs');
const path = require('node:path');

const cssDir = path.join(__dirname, '../dist/css');
const fontsDir = path.join(__dirname, '../dist/fonts');

const css = readFileSync(path.join(cssDir, 'fonts.css'), 'utf8');
const faces = css.match(/@font-face\s*{[^}]*}/g) ?? [];
assert(faces.length > 0, 'fonts.css has no @font-face rules');

const referenced = faces.map((face) => {
  const urls = [...face.matchAll(/url\(["']?([^"')]+)["']?\)/g)].map((m) => m[1]);
  assert.equal(urls.length, 1, `expected one source per font face:\n${face}`);

  const [url] = urls;
  // A relative URL lets consumers' bundlers find the file. An inlined font
  // makes every page download all weights before it can render.
  assert.match(url, /^\.\.\/fonts\/[\w-]+\.woff2$/, `unexpected font URL: ${url.slice(0, 80)}`);
  assert(existsSync(path.resolve(cssDir, url)), `${url} is missing from dist`);
  assert.match(face, /font-display:\s*swap/, `${url} does not set font-display: swap`);
  return path.basename(url);
});

// Ignore hidden files such as .DS_Store, but still catch unused font formats.
assert.deepEqual(
  readdirSync(fontsDir).filter((file) => !file.startsWith('.')).sort(),
  [...new Set(referenced)].sort(),
  'dist/fonts does not match the files used by fonts.css'
);
console.log(`fonts.css: ${new Set(referenced).size} font files match dist/fonts`);
