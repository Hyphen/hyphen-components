import { ReactNode } from 'react';

/**
 * Returns the id of a field's validation message, or undefined when `error`
 * renders no message. Use it as the message's id and in the input's
 * `aria-describedby`.
 */
export const getErrorMessageId = (
  fieldId: string,
  error: ReactNode
): string | undefined =>
  error && error !== true ? `${fieldId}Error` : undefined;
