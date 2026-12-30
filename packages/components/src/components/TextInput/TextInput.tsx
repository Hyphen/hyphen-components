import { Box, BoxProps } from '../Box/Box';
import React, {
  ChangeEvent,
  FocusEvent,
  ForwardRefExoticComponent,
  InputHTMLAttributes,
  KeyboardEvent,
  MouseEvent,
  ReactNode,
  forwardRef,
} from 'react';

import { FormControl, FormControlProps } from '../FormControl/FormControl';
import { ResponsiveProp } from '../../types';
import classNames from 'classnames';

import { getAutoCompleteValue } from '../../lib/getAutoCompleteValue';
import {
  FieldAffix,
  FieldBox,
  FieldClearButton,
  getFieldControlProps,
} from '../Field/Field';

export type TextInputSizeType = 'sm' | 'md' | 'lg';
interface TextInputOwnProps {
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
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  /**
   * The text value of the input. Required since our Input is a controlled component.
   */
  value: InputHTMLAttributes<HTMLInputElement>['value'];
  /**
   * The input's autocomplete behavior.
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
   * Visually hide the label.
   */
  hideLabel?: boolean;
  /**
   * Additional clarifying text to help describe the input
   */
  helpText?: ReactNode;
  /**
   * Props passed directly to the input element of the component
   */
  inputProps?: Omit<BoxProps<'input'>, 'as'>;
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
  onBlur?: (event: FocusEvent<HTMLInputElement>) => void;
  /**
   * Callback function to call when input us cleared. When this is passed,
   * the input will display an icon on the right side, for triggering this callback.
   */
  onClear?: (
    event: MouseEvent<HTMLButtonElement> | KeyboardEvent<HTMLButtonElement>
  ) => void;
  /**
   * Callback function to call on focus event.
   */
  onFocus?: (event: FocusEvent<HTMLInputElement>) => void;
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
   * The size of the text input.
   */
  size?: TextInputSizeType | ResponsiveProp<TextInputSizeType>;
  /**
   * An input helper rendered after the input field value
   */
  suffix?: ReactNode;
  /**
   * The input 'type' value. Defaults to type 'text'.
   */
  type?: InputHTMLAttributes<HTMLInputElement>['type'];
}

export type TextInputProps = TextInputOwnProps &
  Omit<FormControlProps, keyof TextInputOwnProps>;

export const TextInput: ForwardRefExoticComponent<TextInputProps> = forwardRef<
  HTMLDivElement,
  TextInputProps
>(
  (
    {
      id,
      label,
      onChange,
      value,
      autoComplete = false,
      autoFocus = false,
      error = false,
      helpText,
      hideLabel = false,
      inputProps = {},
      isDisabled = false,
      isRequired = false,
      maxLength = undefined,
      name = '',
      onBlur = undefined,
      onClear = undefined,
      onFocus = undefined,
      prefix = undefined,
      placeholder = '',
      requiredIndicator = ' *',
      suffix = undefined,
      size = 'md',
      type = 'text',
      ...restProps
    },
    ref
  ) => {
    const computedInputProps: TextInputProps['inputProps'] = {
      ...inputProps, // These are spread first so that we don't have top level props overwritten by the user.
      ...getFieldControlProps({
        className: classNames(inputProps.className, {
          'p-h-0': !suffix && !prefix,
        }),
        describedBy: inputProps['aria-describedby'],
        error,
        hideLabel,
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
      type,
      value,
    };

    return (
      <FormControl
        helpText={helpText}
        error={error}
        label={label}
        id={id}
        hideLabel={hideLabel}
        isDisabled={isDisabled}
        isRequired={isRequired}
        requiredIndicator={requiredIndicator}
        ref={ref}
        {...restProps}
      >
        <FieldBox
          control="text"
          direction="row"
          error={error}
          isDisabled={isDisabled}
          overflow="hidden"
          size={size}
        >
          {prefix && (
            <FieldAffix position="prefix" color="secondary">
              {prefix}
            </FieldAffix>
          )}
          <Box as="input" {...computedInputProps} />
          {!!onClear && !!value && <FieldClearButton onClear={onClear} />}
          {suffix && (
            <FieldAffix position="suffix" color="secondary">
              {suffix}
            </FieldAffix>
          )}
        </FieldBox>
      </FormControl>
    );
  }
);

TextInput.displayName = 'TextInput';
