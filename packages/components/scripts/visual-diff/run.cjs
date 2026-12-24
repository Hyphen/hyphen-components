/**
 * Screenshot every story in two Storybook builds and compare them.
 *
 *   node scripts/visual-diff/run.cjs <before> <after> <output> [--allow-changes]
 *
 * <before> and <after> are `storybook-static` folders. Images, an HTML report
 * and a Markdown summary are written to <output>, which must not exist yet.
 */
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const { chromium } = require('playwright');
const { comparePngs, pairStories, hasFailed } = require('./compare.cjs');
const { renderMarkdown, renderHtml } = require('./report.cjs');

const VARIANTS = [
  { name: 'light', width: 1200, height: 800, theme: 'light' },
  { name: 'dark', width: 1200, height: 800, theme: 'dark' },
  { name: 'mobile', width: 375, height: 812, theme: 'light' },
];
const STORY_TIMEOUT = 15000;
const WORKERS = Math.min(os.availableParallelism(), 6);
const CONTENT_TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
};

function serve(root) {
  const server = http.createServer((request, response) => {
    const { pathname } = new URL(request.url, 'http://localhost');
    fs.readFile(
      path.join(root, decodeURIComponent(pathname)),
      (error, body) => {
        if (error) {
          response.writeHead(404).end();
          return;
        }
        response
          .writeHead(200, {
            'content-type':
              CONTENT_TYPES[path.extname(pathname)] ??
              'application/octet-stream',
            'cache-control': 'max-age=3600',
          })
          .end(body);
      }
    );
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

async function screenshot(page, server, id, theme) {
  const { port } = server.address();
  await page.goto(
    `http://127.0.0.1:${port}/iframe.html?viewMode=story&id=${id}&globals=theme:${theme}`,
    { timeout: STORY_TIMEOUT }
  );
  // Storybook reports "finished" once the story and its play function are done.
  const phase = await page.waitForFunction(
    () => {
      // Shown when a story throws or its file fails to load.
      if (document.body.classList.contains('sb-show-errordisplay')) {
        return 'errored';
      }
      const current = window.__STORYBOOK_PREVIEW__?.currentRender?.phase;
      return ['finished', 'errored', 'aborted'].includes(current) && current;
    },
    null,
    { timeout: STORY_TIMEOUT }
  );
  if ((await phase.jsonValue()) !== 'finished') {
    throw new Error('the story threw an error');
  }
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(resolve));
    });
  });
  return page.screenshot({
    animations: 'disabled',
    caret: 'hide',
    fullPage: true,
  });
}

async function main() {
  const allowChanges = process.argv.includes('--allow-changes');
  const [beforeDir, afterDir, outputDir] = process.argv
    .slice(2)
    .filter((argument) => !argument.startsWith('--'));
  if (!outputDir) {
    throw new Error(
      'Usage: run.cjs <before> <after> <output> [--allow-changes]'
    );
  }

  const readIndex = (dir) =>
    JSON.parse(fs.readFileSync(path.join(dir, 'index.json'), 'utf8'));
  const stories = pairStories(readIndex(beforeDir), readIndex(afterDir));
  if (stories.shared.length === 0) {
    throw new Error('The two Storybook builds have no stories in common.');
  }

  fs.mkdirSync(outputDir);
  const queue = VARIANTS.flatMap((variant) =>
    stories.shared.map((id) => ({ id, variant, name: `${id}.${variant.name}` }))
  );
  const result = {
    compared: queue.length,
    changed: [],
    errors: [],
    added: stories.added,
    removed: stories.removed,
  };

  const [before, after] = await Promise.all([
    serve(beforeDir),
    serve(afterDir),
  ]);
  const browser = await chromium.launch({
    channel: 'chrome',
    args: [
      // GPU rendering varies by a few pixels between identical screenshots.
      '--disable-gpu',
      // Remote images would make results depend on the network, so block them.
      '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
    ],
  });

  async function worker() {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    // Chrome's minimum window width makes outerWidth unreliable on mobile sizes.
    await context.addInitScript(() => {
      Object.defineProperty(window, 'outerWidth', {
        get: () => window.innerWidth,
      });
    });
    const openPage = async () => {
      const page = await context.newPage();
      await page.clock.setFixedTime(new Date('2026-01-15T12:00:00Z'));
      return page;
    };
    const beforePage = await openPage();
    const afterPage = await openPage();

    async function capture({ id, variant }) {
      const { width, height, theme } = variant;
      const take = async (page, server) => {
        await page.setViewportSize({ width, height });
        return screenshot(page, server, id, theme);
      };
      const [beforeShot, afterShot] = await Promise.allSettled([
        take(beforePage, before),
        take(afterPage, after),
      ]);
      if (afterShot.status === 'rejected') throw afterShot.reason;
      // A story that is only broken in <before> has nothing to compare with.
      if (beforeShot.status === 'rejected') return { noBaseline: true };
      const images = [beforeShot.value, afterShot.value];
      return { images, ...comparePngs(...images) };
    }

    for (let item = queue.shift(); item; item = queue.shift()) {
      const { name } = item;
      try {
        // Retry once, so only differences that repeat are reported.
        let comparison = await capture(item).catch(() => null);
        if (comparison?.changedPixels !== 0) {
          comparison = await capture(item);
        }
        if (comparison.noBaseline) {
          result.added.push(name);
        } else if (comparison.changedPixels > 0) {
          const [beforeImage, afterImage] = comparison.images;
          const save = (kind, image) =>
            fs.writeFileSync(
              path.join(outputDir, `${name}.${kind}.png`),
              image
            );
          save('before', beforeImage);
          save('after', afterImage);
          save('diff', comparison.diff);
          result.changed.push({
            name,
            changedPixels: comparison.changedPixels,
          });
        }
      } catch (error) {
        result.errors.push({ name, message: error.message.split('\n')[0] });
      }
    }
    await context.close();
  }

  try {
    await Promise.all(Array.from({ length: WORKERS }, worker));
  } finally {
    await browser.close();
    before.close();
    after.close();
  }

  const byName = (a, b) => a.name.localeCompare(b.name);
  result.changed.sort(byName);
  result.errors.sort(byName);
  const summary = renderMarkdown(result);
  fs.writeFileSync(path.join(outputDir, 'summary.md'), summary);
  fs.writeFileSync(path.join(outputDir, 'index.html'), renderHtml(result));
  console.log(summary);

  if (hasFailed(result, allowChanges)) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
