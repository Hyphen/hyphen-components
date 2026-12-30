/**
 * @jest-environment node
 */
import fs from 'fs';
import path from 'path';
import { compile } from 'sass';

/**
 * CSS fails silently: an undefined variable or class name just drops the
 * style. These checks read the source so that a typo fails a test instead.
 * Stylesheets are compiled first, so names built by Sass are checked too.
 */
const srcDir = path.resolve(__dirname, '..');
const tokensDir = path.resolve(srcDir, '../../design-tokens/build');

// Set at runtime by Radix, not by this package.
const isExternalVariable = (name: string) => name.startsWith('--radix-');

const readSources = (dir: string): Array<{ file: string; text: string }> =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) return readSources(file);
    if (!/\.(scss|tsx?)$/.test(file) || /\.(test|stories)\./.test(file)) {
      return [];
    }
    const text = file.endsWith('.scss')
      ? compile(file, {
          loadPaths: [path.resolve(srcDir, '../node_modules')],
          silenceDeprecations: ['import'],
        }).css
      : fs.readFileSync(file, 'utf8');
    return [{ file, text }];
  });

const sources = readSources(srcDir);
const stylesheets = new Map(
  sources
    .filter(({ file }) => file.endsWith('.scss'))
    .map(({ file, text }) => [file, text])
);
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
    const invalid = [...stylesheets].flatMap(([file, text]) =>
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
          const css = stylesheets.get(
            path.resolve(path.dirname(file), modulePath)
          );
          const classes = new Set(
            [...(css ?? '').matchAll(/\.([a-zA-Z][\w-]*)/g)].map(
              (match) => match[1]
            )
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
