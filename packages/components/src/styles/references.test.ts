import fs from 'fs';
import path from 'path';

/**
 * CSS fails silently: an undefined variable or class name just drops the
 * style. These checks read the source so that a typo fails a test instead.
 */
const srcDir = path.resolve(__dirname, '..');
const tokensDir = path.resolve(srcDir, '../../design-tokens/build');

// Set at runtime by Radix, not by this package.
const isExternalVariable = (name: string) => name.startsWith('--radix-');

const readSources = (dir: string): Array<{ file: string; text: string }> =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) return readSources(file);
    if (!/\.(scss|css|tsx?)$/.test(file) || /\.(test|stories)\./.test(file)) {
      return [];
    }
    return [{ file, text: fs.readFileSync(file, 'utf8') }];
  });

const sources = readSources(srcDir);
const relative = (file: string) => path.relative(srcDir, file);

describe('style references', () => {
  test('every CSS variable without a fallback is defined', () => {
    const tokens = fs.readFileSync(
      path.join(tokensDir, 'css/variables.css'),
      'utf8'
    );
    const defined = new Set(
      [tokens, ...sources.map(({ text }) => text)].flatMap((text) =>
        [...text.matchAll(/(--[\w-]+)['"\]]*(?:\s+as\s+\w+\])?\s*:/g)].map(
          (match) => match[1]
        )
      )
    );

    const missing = sources.flatMap(({ file, text }) =>
      [...text.matchAll(/var\(\s*(--[\w-]+)\s*\)/g)]
        .map((match) => match[1])
        .filter((name) => !defined.has(name) && !isExternalVariable(name))
        .map((name) => `${relative(file)}: ${name}`)
    );

    expect(missing).toEqual([]);
  });

  test('no declaration uses a variable name without var()', () => {
    const invalid = sources
      .filter(({ file }) => file.endsWith('.scss'))
      .flatMap(({ file, text }) =>
        [...text.matchAll(/^\s*[a-z][\w-]*:\s*--.*$/gm)].map(
          (match) => `${relative(file)}: ${match[0].trim()}`
        )
      );

    expect(invalid).toEqual([]);
  });

  test('every CSS module class used by a component exists', () => {
    const missing = sources
      .filter(({ file }) => file.endsWith('.tsx'))
      .flatMap(({ file, text }) =>
        [
          ...text.matchAll(
            /import (\w+) from ['"](\.[^'"]+\.module\.scss)['"]/g
          ),
        ].flatMap(([, name, modulePath]) => {
          const scss = fs.readFileSync(
            path.resolve(path.dirname(file), modulePath),
            'utf8'
          );
          const classes = new Set(
            [...scss.matchAll(/\.([a-zA-Z][\w-]*)/g)].map((match) => match[1])
          );
          const used = [
            ...text.matchAll(
              new RegExp(
                `\\b${name}(?:\\.(\\w+)|\\[\\s*['"]([^'"]+)['"]\\s*\\])`,
                'g'
              )
            ),
          ].map((match) => match[1] ?? match[2]);

          return used
            .filter((className) => !classes.has(className))
            .map((className) => `${relative(file)}: ${className}`);
        })
      );

    expect(missing).toEqual([]);
  });
});
