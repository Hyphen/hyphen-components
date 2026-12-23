const babel = require('@babel/core');
const fs = require('fs');
const path = require('path');

const designTokens = require('../../build/json/variables.json');
const tokenModule = require('../../build/tokens');

const buildDir = path.join(__dirname, '../../build/tokens');

const forEachToken = (node, visit, keys = []) => {
  if ('value' in node && 'path' in node) {
    visit(node, keys);
    return;
  }
  Object.entries(node).forEach(([key, child]) =>
    forEachToken(child, visit, [...keys, key]),
  );
};

describe('token module', () => {
  test('keeps every token at the same path, with only its values', () => {
    let count = 0;

    forEachToken(designTokens, (token, keys) => {
      const slim = keys.reduce((node, key) => node[key], tokenModule.default);
      const expected = { value: token.value };
      if (token.darkValue !== undefined) expected.darkValue = token.darkValue;

      expect({ keys, token: slim }).toEqual({ keys, token: expected });
      count += 1;
    });

    expect(count).toBeGreaterThan(0);
  });

  test('lists token names in the order they are defined', () => {
    const { color, size } = designTokens;

    expect(tokenModule.SPACING_OPTIONS).toEqual(Object.keys(size.spacing));
    expect(tokenModule.WIDTH_OPTIONS).toEqual(Object.keys(size.dimension));
    expect(tokenModule.FONT_COLOR_OPTIONS).toEqual(Object.keys(color.font));
    expect(tokenModule.Z_INDEX_OPTIONS).toEqual(Object.keys(size['z-index']));
  });

  test('lists base colors by the names components accept', () => {
    expect(tokenModule.BASE_COLOR_OPTIONS).toEqual(
      expect.arrayContaining(['white', 'black', 'magenta', 'blue-500']),
    );
    expect(tokenModule.BASE_COLOR_OPTIONS.join()).not.toMatch(
      /-base|-value|undefined/,
    );
  });

  test('gives breakpoints numeric widths and a base breakpoint', () => {
    const { breakpoint } = designTokens.size;

    expect(tokenModule.BREAKPOINTS).toEqual([
      ...Object.keys(breakpoint).map((name) => ({
        name,
        minWidth: Number.parseInt(breakpoint[name].value, 10),
      })),
      { name: 'base', minWidth: 0 },
    ]);
  });

  test('has the same contents in ESM and CommonJS', () => {
    const source = fs.readFileSync(path.join(buildDir, 'esm/index.js'), 'utf-8');
    const { code } = babel.transformSync(source, {
      configFile: false,
      plugins: ['@babel/plugin-transform-modules-commonjs'],
    });
    const esm = {};
    new Function('exports', code)(esm);

    expect({ ...esm }).toEqual({ ...tokenModule });
  });
});
