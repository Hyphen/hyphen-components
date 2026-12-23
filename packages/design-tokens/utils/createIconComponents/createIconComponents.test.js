const babel = require('@babel/core');
const fs = require('fs');
const path = require('path');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

const { ICON_NAMES } = require('../../build/tokens');
const iconModule = require('../../build/assets/icons/react');
const pascalCase = require('../pascalCase/pascalCase');

const iconsDir = path.join(__dirname, '../../build/assets/icons/react');

// Run an ESM build file by converting it to CommonJS in memory.
const loadEsm = (file) => {
  const { code } = babel.transformSync(fs.readFileSync(file, 'utf-8'), {
    configFile: false,
    plugins: ['@babel/plugin-transform-modules-commonjs'],
  });
  const exports = {};
  const load = (request) =>
    request.startsWith('.')
      ? loadEsm(path.join(path.dirname(file), `${request}.js`))
      : require(request);
  new Function('exports', 'require', code)(exports, load);
  return exports;
};

describe('icon components', () => {
  const esmModule = loadEsm(path.join(iconsDir, 'esm/index.js'));

  test('maps every icon name to a component', () => {
    expect(Object.keys(iconModule.default)).toEqual(ICON_NAMES);
    expect(Object.keys(esmModule.default)).toEqual(ICON_NAMES);
  });

  test.each(ICON_NAMES)('%s renders the same from every export', (name) => {
    const exportName = `${pascalCase(name)}Icon`;
    const props = { className: 'custom', width: '2em' };
    const markup = renderToStaticMarkup(
      React.createElement(iconModule.default[name], props),
    );

    expect(markup).toMatch(/^<svg [^>]*width="2em"[^>]*class="custom"/);
    [
      iconModule[exportName],
      esmModule.default[name],
      esmModule[exportName],
    ].forEach((Icon) => {
      expect(renderToStaticMarkup(React.createElement(Icon, props))).toBe(
        markup,
      );
    });
  });

  test.each(ICON_NAMES)('%s can be dropped when unused', (name) => {
    const file = path.join(iconsDir, `esm/${pascalCase(name)}.js`);

    expect(fs.readFileSync(file, 'utf-8')).toContain(
      '= /*#__PURE__*/forwardRef(',
    );
  });

  test('declares a type for every named export', () => {
    const types = fs.readFileSync(path.join(iconsDir, 'index.d.ts'), 'utf-8');
    const declared = [...types.matchAll(/declare const (\w+Icon):/g)].map(
      ([, name]) => name,
    );

    expect(declared.sort()).toEqual(
      Object.keys(iconModule)
        .filter((name) => name !== 'default')
        .sort(),
    );
  });
});
