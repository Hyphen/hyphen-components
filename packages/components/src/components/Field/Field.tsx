import React, { forwardRef, KeyboardEvent, MouseEvent, ReactNode } from 'react';
import classNames from 'classnames';
import { Box, BoxProps } from '../Box/Box';
import { HelpText } from '../HelpText/HelpText';
import { Icon } from '../Icon/Icon';
import { InputValidationMessage } from '../InputValidationMessage/InputValidationMessage';
import { generateResponsiveClasses } from '../../lib/generateResponsiveClasses';
import { getErrorMessageId } from '../../lib/getErrorMessageId';
import { ResponsiveProp } from '../../types';
import styles from './Field.module.scss';

/*
 * The shared parts of the text, textarea and native select fields. These are
 * internal: the public components are TextInput, TextareaInput,
 * SelectInputNative and their Inset versions.
 */

type FieldSize = 'sm' | 'md' | 'lg';

interface FieldBoxProps extends Omit<BoxProps, 'prefix'> {
  /**
   * The kind of control inside the box.
   */
  control: 'text' | 'textarea' | 'select';
  error?: ReactNode;
  isDisabled?: boolean;
  /**
   * Whether the label sits inside the box.
   */
  isInset?: boolean;
  size?: FieldSize | ResponsiveProp<FieldSize>;
}

/**
 * The bordered box around a control. Give the control the `fieldStyles.control`
 * class.
 */
export const FieldBox = ({
  children,
  className,
  control,
  error,
  isDisabled,
  isInset,
  size,
  ...restProps
}: FieldBoxProps) => (
  <Box
    className={classNames(
      'hyphen-components__variables__form-control',
      styles.field,
      ...generateResponsiveClasses('size', size).map((name) => styles[name]),
      {
        [styles.inset]: isInset,
        [styles.select]: control === 'select',
        [styles.textarea]: control === 'textarea',
        [styles.disabled]: isDisabled,
        [styles.error]: error,
      },
      className
    )}
    {...restProps}
  >
    {children}
  </Box>
);

interface FieldAffixProps {
  children: ReactNode;
  position: 'prefix' | 'suffix';
}

/**
 * Content before or after the control, such as a unit or a protocol.
 */
export const FieldAffix = ({
  children,
  className,
  position,
  ...restProps
}: FieldAffixProps & Omit<BoxProps, keyof FieldAffixProps>) => (
  <Box
    background="secondary"
    className={classNames(
      position === 'prefix' ? styles.prefix : styles.suffix,
      'ws-nowrap',
      className
    )}
    {...restProps}
  >
    {children}
  </Box>
);

interface FieldClearButtonProps {
  onClear: (
    event: MouseEvent<HTMLButtonElement> | KeyboardEvent<HTMLButtonElement>
  ) => void;
}

export const FieldClearButton = ({ onClear }: FieldClearButtonProps) => (
  <button
    type="button"
    onClick={onClear}
    onKeyUp={(event) => {
      if (event.keyCode === 13) onClear(event);
    }}
    className={styles['clear-button']}
    data-testid="text-input-clear-button"
    aria-label="clear input"
  >
    <Icon name="remove" className="display-block" />
  </button>
);

interface InsetFieldLabelProps {
  id: string;
  isRequired?: boolean;
  label: ReactNode;
  requiredIndicator?: ReactNode;
}

/**
 * The floating label. It must come after the control, as its sibling.
 */
export const InsetFieldLabel = ({
  id,
  isRequired,
  label,
  requiredIndicator,
}: InsetFieldLabelProps) => (
  <label htmlFor={id} className={styles.label} id={`${id}Label`}>
    {label}
    {isRequired && requiredIndicator && <span>{requiredIndicator}</span>}
  </label>
);

interface InsetFieldProps {
  children: ReactNode;
  className?: string;
  error?: ReactNode;
  helpText?: ReactNode;
  id: string;
}

/**
 * Wraps an inset field with its help text and error message. Fields with the
 * label above use `FormControl` for this.
 */
export const InsetField = forwardRef<HTMLDivElement, InsetFieldProps>(
  ({ children, className, error, helpText, id }, ref) => (
    <Box width="100" ref={ref} className={className}>
      {children}
      {helpText && <HelpText>{helpText}</HelpText>}
      {error && error !== true && (
        <InputValidationMessage id={getErrorMessageId(id, error)}>
          {error}
        </InputValidationMessage>
      )}
    </Box>
  )
);

InsetField.displayName = 'InsetField';

interface FieldControlOptions {
  className?: string;
  /**
   * Ids from the consumer, kept alongside the error message's id.
   */
  describedBy?: string;
  error?: ReactNode;
  hideLabel?: boolean;
  id: string;
  isDisabled?: boolean;
  isRequired?: boolean;
  label?: string;
}

/**
 * The attributes every control needs: its style, its name and its state.
 */
export const getFieldControlProps = ({
  className,
  describedBy,
  error,
  hideLabel,
  id,
  isDisabled,
  isRequired,
  label,
}: FieldControlOptions) => ({
  'aria-describedby':
    classNames(describedBy, getErrorMessageId(id, error)) || undefined,
  'aria-invalid': !!error,
  'aria-label': label,
  'aria-labelledby': label && !hideLabel ? `${id}Label` : undefined,
  'aria-required': isRequired,
  className: classNames(styles.control, className),
  disabled: isDisabled,
  id,
  required: isRequired,
});

export { styles as fieldStyles };
