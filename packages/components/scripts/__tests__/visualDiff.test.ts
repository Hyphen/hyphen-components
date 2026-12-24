/** @jest-environment node */
const { PNG } = require('pngjs');
const {
  comparePngs,
  hasFailed,
  pairStories,
} = require('../visual-diff/compare.cjs');
const { renderHtml, renderMarkdown } = require('../visual-diff/report.cjs');

type Rgb = [number, number, number];

const WHITE: Rgb = [255, 255, 255];

function createPng(width: number, height: number, pixels: Rgb[] = []): Buffer {
  const png = new PNG({ width, height });
  for (let i = 0; i < width * height; i++) {
    png.data.set([...(pixels[i] ?? WHITE), 255], i * 4);
  }
  return PNG.sync.write(png);
}

const emptyResult = {
  compared: 3,
  changed: [],
  errors: [],
  added: [],
  removed: [],
};

describe('comparePngs', () => {
  it('finds no change between identical images', () => {
    expect(comparePngs(createPng(2, 2), createPng(2, 2))).toEqual({
      changedPixels: 0,
    });
  });

  it('detects the smallest possible color change and marks it in red', () => {
    const { changedPixels, diff } = comparePngs(
      createPng(2, 1),
      createPng(2, 1, [WHITE, [255, 255, 254]])
    );

    expect(changedPixels).toBe(1);
    expect([...PNG.sync.read(diff).data]).toEqual([
      255, 255, 255, 255, 255, 0, 0, 255,
    ]);
  });

  it('counts the extra area when the size changes', () => {
    const { changedPixels, diff } = comparePngs(
      createPng(2, 2),
      createPng(2, 3)
    );

    expect(changedPixels).toBe(2);
    expect(PNG.sync.read(diff)).toMatchObject({ width: 2, height: 3 });
  });
});

describe('pairStories', () => {
  it('pairs shared stories, lists added and removed ones, and skips docs', () => {
    const index = (...entries: { id: string; type: string }[]) => ({
      entries: Object.fromEntries(entries.map((entry) => [entry.id, entry])),
    });

    expect(
      pairStories(
        index(
          { id: 'button--basic', type: 'story' },
          { id: 'button--old', type: 'story' },
          { id: 'button--docs', type: 'docs' }
        ),
        index(
          { id: 'button--basic', type: 'story' },
          { id: 'button--new', type: 'story' },
          { id: 'button--docs', type: 'docs' }
        )
      )
    ).toEqual({
      shared: ['button--basic'],
      added: ['button--new'],
      removed: ['button--old'],
    });
  });
});

describe('hasFailed', () => {
  const changed = [{ name: 'button--basic.light', changedPixels: 4 }];
  const errors = [{ name: 'button--basic.light', message: 'timed out' }];

  it('passes when nothing changed', () => {
    expect(hasFailed(emptyResult, false)).toBe(false);
  });

  it('fails on changes until they are approved', () => {
    expect(hasFailed({ ...emptyResult, changed }, false)).toBe(true);
    expect(hasFailed({ ...emptyResult, changed }, true)).toBe(false);
  });

  it('fails on render errors even when changes are approved', () => {
    expect(hasFailed({ ...emptyResult, errors }, true)).toBe(true);
  });
});

describe('reports', () => {
  it('limits long lists in the summary', () => {
    const changed = Array.from({ length: 60 }, (_, i) => ({
      name: `story-${i}`,
      changedPixels: 1,
    }));

    const summary = renderMarkdown({ ...emptyResult, changed });

    expect(summary).toContain('3 comparisons, 60 changed, 0 failed to render');
    expect(summary).toContain('`story-49`');
    expect(summary).not.toContain('`story-50`');
    expect(summary).toContain('…and 10 more');
  });

  it('shows each changed story and escapes error messages', () => {
    const html = renderHtml({
      ...emptyResult,
      changed: [{ name: 'button--basic.dark', changedPixels: 4 }],
      errors: [{ name: 'card--basic.light', message: '<script>' }],
    });

    for (const kind of ['before', 'after', 'diff']) {
      expect(html).toContain(`src="button--basic.dark.${kind}.png"`);
    }
    expect(html).toContain('&lt;script&gt;');
    expect(html).not.toContain('<script>');
  });
});
