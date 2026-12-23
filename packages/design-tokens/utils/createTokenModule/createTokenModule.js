const babel = require('@babel/core');
const fs = require('fs');
const path = require('path');
const writeDualPackage = require('../writeDualPackage/writeDualPackage');

const BUILD_DIR = path.join(__dirname, '..', '..', 'build');
const ICONS_DIR = path.join(__dirname, '..', '..', 'assets/icons');

const HEADER =
  '/**\n * This file was auto-generated. DO NOT edit the contents of this file directly.\n */\n\n';

const isToken = (node) => 'value' in node && 'path' in node;

/**
 * Style Dictionary adds build metadata to every token. Keep only what apps read.
 */
const pickValues = (node) => {
  if (isToken(node)) {
    return 'darkValue' in node
      ? { value: node.value, darkValue: node.darkValue }
      : { value: node.value };
  }

  return Object.fromEntries(
    Object.entries(node).map(([key, child]) => [key, pickValues(child)]),
  );
};

const getBaseColorOptions = (baseColors) =>
  Object.entries(baseColors).flatMap(([colorName, color]) =>
    isToken(color)
      ? colorName
      : Object.keys(color).map((grade) =>
          grade === 'base' ? colorName : `${colorName}-${grade}`,
        ),
  );

const getIconNames = () =>
  fs
    .readdirSync(ICONS_DIR)
    .filter((file) => path.extname(file).toLowerCase() === '.svg')
    .map((file) => path.basename(file, path.extname(file)));

/**
 * Each entry is [export name, value, TypeScript type]. The values are written out
 * as literals so bundlers can drop the ones an app doesn't use.
 */
const getConstants = ({ assets, color, size }) => [
  ['ICON_NAMES', getIconNames(), 'IconName[]'],
  [
    'BORDER_RADIUS_OPTIONS',
    Object.keys(size['border-radius']),
    'BorderRadiusSize[]',
  ],
  ['BORDER_SIZE_OPTIONS', Object.keys(size['border-width']), 'BorderSize[]'],
  [
    'BREAKPOINT_OPTIONS',
    Object.keys(size.breakpoint),
    "(BreakpointSize | 'base')[]",
  ],
  [
    'BREAKPOINTS',
    [
      ...Object.entries(size.breakpoint).map(([name, { value }]) => ({
        name,
        minWidth: parseInt(value, 10),
      })),
      { name: 'base', minWidth: 0 },
    ],
    "{ name: BreakpointSize | 'base'; minWidth: number }[]",
  ],
  ['BASE_COLOR_OPTIONS', getBaseColorOptions(color.base), 'BaseColor[]'],
  ['BASE_COLOR_NAMES', Object.keys(color.base), 'ColorName[]'],
  ['FONT_COLOR_OPTIONS', Object.keys(color.font), 'FontColor[]'],
  [
    'BACKGROUND_COLOR_OPTIONS',
    Object.keys(color.background),
    'BackgroundColor[]',
  ],
  ['BORDER_COLOR_OPTIONS', Object.keys(color.border), 'BorderColor[]'],
  ['FONT_SIZE_OPTIONS', Object.keys(size['font-size']), 'FontSize[]'],
  ['FONT_FAMILY_OPTIONS', Object.keys(assets['font-family']), 'FontFamily[]'],
  ['FONT_WEIGHT_OPTIONS', Object.keys(size['font-weight']), 'FontWeight[]'],
  ['HEADING_SIZE_OPTIONS', Object.keys(size.heading), 'HeadingSize[]'],
  ['HEIGHT_OPTIONS', Object.keys(size.dimension), 'HeightSize[]'],
  ['LINE_HEIGHT_OPTIONS', Object.keys(size['line-height']), 'LineHeightSize[]'],
  ['SPACING_OPTIONS', Object.keys(size.spacing), 'SpacingSize[]'],
  ['WIDTH_OPTIONS', Object.keys(size.dimension), 'WidthSize[]'],
  ['Z_INDEX_OPTIONS', Object.keys(size['z-index']), 'ZIndexSize[]'],
  [
    'Z_INDEX_VALUES',
    pickValues(size['z-index']),
    'Record<ZIndexSize, { value: string }>',
  ],
  ['BOX_SHADOW_OPTIONS', Object.keys(size['box-shadow']), 'BoxShadowSize[]'],
];

const toTypeLiteral = (node) =>
  typeof node === 'object'
    ? `{ ${Object.entries(node)
        .map(([key, child]) => `${JSON.stringify(key)}: ${toTypeLiteral(child)};`)
        .join(' ')} }`
    : typeof node;

/**
 * Writes build/tokens: token values as the default export, and lists of token
 * names as named exports.
 */
function createTokenModule() {
  const designTokens = JSON.parse(
    fs.readFileSync(path.join(BUILD_DIR, 'json/variables.json'), 'utf-8'),
  );
  const tokens = pickValues(designTokens);
  const constants = getConstants(designTokens);

  const source = [
    HEADER,
    ...constants.map(
      ([name, value]) => `export const ${name} = ${JSON.stringify(value)};\n`,
    ),
    `\nconst tokens = ${JSON.stringify(tokens)};\n\nexport default tokens;\n`,
  ].join('');

  const typeNames = [
    ...new Set(
      constants.flatMap(([, , type]) => type.match(/\b[A-Z]\w+/g) ?? []),
    ),
  ].filter((name) => name !== 'Record');
  const types = [
    HEADER,
    `import type {\n${typeNames.map((name) => `  ${name},\n`).join('')}} from '../types';\n\n`,
    ...constants.map(
      ([name, , type]) => `export declare const ${name}: ${type};\n`,
    ),
    `\ndeclare const tokens: ${toTypeLiteral(tokens)};\n\nexport default tokens;\n`,
  ].join('');

  const { code: commonJs } = babel.transformSync(source, {
    configFile: false,
    plugins: ['@babel/plugin-transform-modules-commonjs'],
  });

  const outputDir = path.join(BUILD_DIR, 'tokens');
  fs.rmSync(outputDir, { recursive: true, force: true });
  fs.mkdirSync(path.join(outputDir, 'esm'), { recursive: true });
  fs.writeFileSync(path.join(outputDir, 'index.js'), commonJs);
  fs.writeFileSync(path.join(outputDir, 'esm/index.js'), source);
  fs.writeFileSync(path.join(outputDir, 'index.d.ts'), types);
  writeDualPackage(outputDir);
}

module.exports = createTokenModule;
