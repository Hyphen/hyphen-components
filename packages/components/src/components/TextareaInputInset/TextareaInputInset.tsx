import React, {
  ChangeEvent,
  forwardRef,
  FocusEvent,
  ForwardRefExoticComponent,
  ReactNode,
  TextareaHTMLAttributes,
} from 'react';
import { ResponsiveProp } from '../../types';

import { Box, BoxProps } from '../Box/Box';
import { getAutoCompleteValue } from '../../lib/getAutoCompleteValue';
import {
  FieldBox,
  fieldStyles,
  getFieldControlProps,
  InsetField,
  InsetFieldLabel,
} from '../Field/Field';

export type TextareaInputInsetSize = 'md' | 'lg';
export interface TextareaInputInsetProps {
  /**
   * The input's id attribute. Used to programmatically tie the input with its label.
   */
  id: string;
  /**
   * Custom content to be displayed above the input. If the label is hidden, will be used to set aria-label attribute.
   */
  label: string;
  /**
   * Callback function to call on change event.
   */
  onChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  /**
   * The text value of the input. Required since our Input is a controlled component.
   */
  value: TextareaHTMLAttributes<HTMLTextAreaElement>['value'];
  /**
   * The textarea's autocomplete behavior.
   */
  autoComplete?: boolean | string;
  /**
   * Automatically focus the input when the page is loaded.
   */
  autoFocus?: boolean;
  /**
   * Custom class to be added to standard input classes.
   */
  className?: string;
  /**
   * Mark the input field as invalid and display a validation message.
   * Pass a string or node to render a validation message below the input.
   */
  error?: ReactNode;
  /**
   * Additional clarifying text to help describe the input
   */
  helpText?: ReactNode;
  /**
   * Props passed directly to the input element of the component
   */
  inputProps?: Omit<BoxProps<'textarea'>, 'as'>;
  /**
   * The input's disabled attribute
   */
  isDisabled?: boolean;
  /**
   * The required and aria-required attributes on the input
   */
  isRequired?: boolean;
  /**
   * The input's 'maxlength' attribute.
   * NOTE: initializing the input with a value longer than the desired maxlength will not trim this value.
   */
  maxLength?: number;
  /**
   * The input's 'name' attribute.
   */
  name?: string;
  /**
   * Callback function to call on blur event.
   */
  onBlur?: (event: FocusEvent<HTMLTextAreaElement>) => void;
  /**
   * Callback function to call on focus event.
   */
  onFocus?: (event: FocusEvent<HTMLTextAreaElement>) => void;
  /**
   * The input placeholder attribute.
   */
  placeholder?: string;
  /**
   * An input helper rendered before the input field value
   */
  prefix?: ReactNode;
  /**
   * Visual indicator that the field is required, that gets appended to the label
   */
  requiredIndicator?: ReactNode;
  /**
   * Textarea resize behavior
   */
  resize?: 'vertical' | 'horizontal' | 'none' | 'both';
  /**
   * number of visible text lines for the control.
   */
  rows?: number;
  /**
   * The size of the text input.
   */
  size?: TextareaInputInsetSize | ResponsiveProp<TextareaInputInsetSize>;
  /**
   * An input helper rendered after the input field value
   */
  suffix?: ReactNode;
}

export const TextareaInputInset: ForwardRefExoticComponent<TextareaInputInsetProps> =
  forwardRef<HTMLDivElement, TextareaInputInsetProps>(
    (
      {
        id,
        label,
        onChange,
        value,
        autoComplete = false,
        autoFocus = false,
        className,
        error = false,
        helpText,
        inputProps = {},
        isDisabled = false,
        isRequired = false,
        maxLength = undefined,
        name = '',
        onBlur = undefined,
        onFocus = undefined,
        placeholder = ' ',
        requiredIndicator = ' *',
        resize = 'vertical',
        rows = 5,
        size = 'md',
      },
      ref
    ) => {
      const computedInputProps: TextareaInputInsetProps['inputProps'] = {
        ...inputProps, // These are spread first so that we don't have top level props overwritten by the user.
        ...getFieldControlProps({
          className: fieldStyles[`resize-${resize}`],
          describedBy: inputProps['aria-describedby'],
          error,
          id,
          isDisabled,
          isRequired,
          label,
        }),
        autoComplete: getAutoCompleteValue(autoComplete),
        autoFocus,
        maxLength,
        name,
        onBlur,
        onChange,
        onFocus,
        placeholder,
        rows,
        value,
      };

      return (
        <InsetField
          className={className}
          error={error}
          helpText={helpText}
          id={id}
          ref={ref}
        >
          <FieldBox
            control="textarea"
            display="block"
            error={error}
            isDisabled={isDisabled}
            isInset
            size={size}
          >
            <Box as="textarea" {...computedInputProps} />
            <InsetFieldLabel
              id={id}
              isRequired={isRequired}
              label={label}
              requiredIndicator={requiredIndicator}
            />
          </FieldBox>
        </InsetField>
      );
    }
  );

TextareaInputInset.displayName = 'TextareaInputInset';
