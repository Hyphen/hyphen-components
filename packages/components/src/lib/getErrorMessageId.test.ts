import { getErrorMessageId } from './getErrorMessageId';

describe('getErrorMessageId', () => {
  test('returns an id when there is a message', () => {
    expect(getErrorMessageId('email', 'Required')).toBe('emailError');
  });

  test.each([true, false, undefined, null, ''])(
    'returns undefined when error is %p',
    (error) => {
      expect(getErrorMessageId('email', error)).toBeUndefined();
    }
  );
});
