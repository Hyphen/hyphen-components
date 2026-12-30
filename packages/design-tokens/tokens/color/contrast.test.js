const { color: background } = require('./background.json');
const { color: font } = require('./font.json');
const { color: base } = require('./base.json');

// WCAG 2 AA for normal-size text.
const MIN_TEXT_CONTRAST = 4.5;

const resolve = (value) =>
  value.startsWith('#')
    ? value
    : value
        .replace(/[{}]/g, '')
        .split('.')
        .reduce((node, key) => node[key], { color: base }).value;

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((offset) => {
    const channel = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a, b) => {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
};

const modeValue = (token, mode) =>
  resolve((mode === 'dark' && token.darkValue) || token.value);

// [font token, background token]. badge-solid-brand is a gradient, so it is
// not covered here.
const pairs = [
  ['danger', 'primary'],
  ['placeholder', 'primary'],
  ['placeholder', 'input-error'],
  ['danger-input', 'input-error'],
  ['secondary', 'primary'],
  ['secondary', 'secondary'],
  ['toast-error', 'toast-error'],
  ...['primary', 'secondary', 'danger', 'success'].flatMap((variant) =>
    ['', '-hover', '-active'].map((state) => [
      `button-${variant}${state}`,
      `button-${variant}${state}`,
    ])
  ),
  ...['grey', 'blue', 'green', 'yellow', 'red', 'purple', 'orange'].map(
    (hue) => [`badge-solid-${hue}`, `badge-solid-${hue}`]
  ),
];

describe.each(['light', 'dark'])('%s mode text contrast', (mode) => {
  test.each(pairs)('%s text on %s is readable', (text, fill) => {
    const ratio = contrast(
      modeValue(font.font[text], mode),
      modeValue(background.background[fill], mode)
    );
    expect(ratio).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
  });
});
