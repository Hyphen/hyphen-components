const borderTokens = require('./border.json');

describe('border color tokens', () => {
  test('uses a darker focus border in light mode and a lighter one in dark mode', () => {
    expect(borderTokens.color.border.focus).toEqual({
      value: '{color.base.grey.500}',
      darkValue: '{color.base.grey.300}',
    });
  });

  test('uses the default dark border color for the secondary button default state', () => {
    const border = borderTokens.color.border;

    expect(border['button-secondary'].darkValue).toBe(
      border.default.darkValue
    );
  });
});
