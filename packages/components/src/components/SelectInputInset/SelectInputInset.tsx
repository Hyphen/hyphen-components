import React, {
  ChangeEvent,
  forwardRef,
  MouseEvent,
  KeyboardEvent,
  FocusEvent,
  ForwardRefExoticComponent,
  ReactNode,
} from 'react';
import { ResponsiveProp } from '../../types';

import { Box, BoxProps } from '../Box/Box';
import { getAutoCompleteValue } from '../../lib/getAutoCompleteValue';
import {
  FieldBox,
  FieldClearButton,
  getFieldControlProps,
  InsetField,
  InsetFieldLabel,
} from '../Field/Field';

export type SelectInputInsetSize = 'md' | 'lg';
export interface SelectInputInsetProps {
  /**
   * The input's id attribute. Used to programmatically tie the input with its label.
   */
  id: string;
  /**
   * Custom content to be displayed above the input. If the label is hidden, will be used to set aria-label attribute.
   */
  label: string;
  /**
   * List of options for the select input.
   */
  options: { value: string | number; label: string | number }[];
  /**
   * Callback function to call on change event.
   */
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  /**
   * Value of selected option. Should match the value key in the option object.
   */
  value: string | number | null;
  /**
   * The select's autocomplete behavior.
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
  inputProps?: Omit<BoxProps<'select'>, 'as'>;
  /**
   * The input's disabled attribute
   */
  isDisabled?: boolean;
  /**
   * The required and aria-required attributes on the input
   */
  isRequired?: boolean;
  /**
   * The input's 'name' attribute.
   */
  name?: string;
  /**
   * Callback function to call on blur event.
   */
  onBlur?: (event: FocusEvent<HTMLSelectElement>) => void;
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
  onFocus?: (event: FocusEvent<HTMLSelectElement>) => void;
  /**
   * The input placeholder attribute.
   */
  placeholder?: string;
  /**
   * Visual indicator that the field is required, that gets appended to the label
   */
  requiredIndicator?: ReactNode;
  /**
   * The size of the text input.
   */
  size?: SelectInputInsetSize | ResponsiveProp<SelectInputInsetSize>;
}

export const SelectInputInset: ForwardRefExoticComponent<SelectInputInsetProps> =
  forwardRef<HTMLDivElement, SelectInputInsetProps>(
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
        inputProps = {},
        isDisabled = false,
        isRequired = false,
        name = '',
        onBlur = undefined,
        onClear = undefined,
        onFocus = undefined,
        options,
        placeholder = 'Select...',
        requiredIndicator = ' *',
        size = 'md',
      },
      ref
    ) => {
      const placeholderOption = { value: '', label: placeholder };
      const optionsWithPlaceholder = [{ ...placeholderOption }, ...options];

      const computedInputProps: SelectInputInsetProps['inputProps'] = {
        ...inputProps, // These are spread first so that we don't have top level props overwritten by the user.
        ...getFieldControlProps({
          className: inputProps.className,
          describedBy: inputProps['aria-describedby'],
          error,
          id,
          isDisabled,
          isRequired,
          label,
        }),
        autoComplete: getAutoCompleteValue(autoComplete),
        autoFocus,
        name,
        onBlur,
        onChange,
        onFocus,
        value: value ?? '',
      };

      return (
        <InsetField error={error} helpText={helpText} id={id} ref={ref}>
          <FieldBox
            control="select"
            direction="row"
            error={error}
            isDisabled={isDisabled}
            isInset
            size={size}
          >
            <Box as="select" {...computedInputProps}>
              {optionsWithPlaceholder.map((option) => (
                <Box
                  as="option"
                  key={option.value}
                  value={option.value}
                  disabled={option.value === ''}
                  hidden={option.value === ''}
                  color={option.value === '' ? 'secondary' : 'base'}
                >
                  {option.label}
                </Box>
              ))}
            </Box>
            {!!onClear && !!value && <FieldClearButton onClear={onClear} />}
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

SelectInputInset.displayName = 'SelectInputInset';
