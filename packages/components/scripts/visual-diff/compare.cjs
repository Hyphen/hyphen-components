const { PNG } = require('pngjs');

/**
 * Compare two PNG buffers pixel by pixel. Both are taken on the same machine in
 * the same browser, so any difference counts and no tolerance is needed.
 *
 * Returns the number of changed pixels and, if there are any, a PNG that marks
 * them in red over a faded copy of the "after" image.
 */
function comparePngs(beforeBuffer, afterBuffer) {
  if (beforeBuffer.equals(afterBuffer)) return { changedPixels: 0 };

  const before = PNG.sync.read(beforeBuffer);
  const after = PNG.sync.read(afterBuffer);
  const width = Math.max(before.width, after.width);
  const height = Math.max(before.height, after.height);
  const diff = new PNG({ width, height });
  let changedPixels = 0;

  // Pixels outside an image read as -1, so a size change counts as a change.
  const pixel = (png, x, y) =>
    x < png.width && y < png.height
      ? png.data.readUInt32BE((y * png.width + x) * 4)
      : -1;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const next = pixel(after, x, y);
      const target = (y * width + x) * 4;

      if (pixel(before, x, y) !== next) {
        changedPixels++;
        diff.data.writeUInt32BE(0xff0000ff, target);
      } else {
        const fade = (shift) => 255 - ((255 - ((next >>> shift) & 255)) >> 2);
        diff.data.set([fade(24), fade(16), fade(8), 255], target);
      }
    }
  }

  return changedPixels === 0
    ? { changedPixels }
    : { changedPixels, diff: PNG.sync.write(diff) };
}

/** Split two Storybook indexes into shared, added and removed story ids. */
function pairStories(beforeIndex, afterIndex) {
  const ids = (index) =>
    Object.values(index.entries)
      .filter((entry) => entry.type === 'story')
      .map((entry) => entry.id);
  const before = new Set(ids(beforeIndex));
  const after = new Set(ids(afterIndex));

  return {
    shared: [...after].filter((id) => before.has(id)),
    added: [...after].filter((id) => !before.has(id)),
    removed: [...before].filter((id) => !after.has(id)),
  };
}

/** Errors always fail. Visual changes fail until they are approved. */
function hasFailed({ changed, errors }, allowChanges) {
  return errors.length > 0 || (changed.length > 0 && !allowChanges);
}

module.exports = { comparePngs, pairStories, hasFailed };
