import React, { FocusEvent, ReactNode, FocusEventHandler } from 'react';
import classNames from 'classnames';
import Select, {
  components,
  ClearIndicatorProps,
  InputProps,
  GroupBase,
  OptionsOrGroups,
  OnChangeValue,
} from 'react-select';
import AsyncCreatableSelect, {
  AsyncCreatableProps,
} from 'react-select/async-creatable';
import AsyncSelect from 'react-select/async';
import CreatableSelect from 'react-select/creatable';
import { ResponsiveProp } from '../../types';
import { generateResponsiveClasses } from '../../lib';
import { getErrorMessageId } from '../../lib/getErrorMessageId';
import { Box } from '../Box/Box';
import { Icon } from '../Icon/Icon';
import { FormLabel } from '../FormLabel/FormLabel';
import { InputValidationMessage } from '../InputValidationMessage/InputValidationMessage';
import styles from './SelectInput.module.scss';

type SelectOption = {
  value: string;
  label: ReactNode;
  [key: string]: unknown;
};
type SelectGroupOptions = GroupBase<SelectOption>;

// react-select sets its own aria-describedby on the input, so add the error
// message here. Keep this outside SelectInput: a new component on each render
// would remount the input and lose focus.
const Input = (props: InputProps<SelectOption, boolean, SelectGroupOptions>) => (
  <components.Input
    {...props}
    aria-describedby={
      classNames(
        props['aria-describedby'],
        props.selectProps['aria-errormessage']
      ) || undefined
    }
  />
);

export type SelectInputOptions = OptionsOrGroups<
  SelectOption,
  SelectGroupOptions
>;

export type SimulatedEventPayloadType = {
  target: {
    name: string;
    value: OnChangeValue<SelectOption, boolean>;
  };
};

export type TextInputSize =
  | 'sm'
  | 'md'
  | 'lg'
  | ResponsiveProp<'sm' | 'md' | 'lg'>;

interface SelectInputOwnProps {
  /**
   * The id attribute of the input.
   */
  id: string;
  /**
   * Custom content to be displayed above the input. If the label is hidden, will be used to set aria-label attribute.
   */
  label: string;
  /**
   * Callback function to call on change event.
   */
  onChange: (event: SimulatedEventPayloadType) => void;
  /**
   * The value(s) of select.
   */
  value: any | any[]; // eslint-disable-line @typescript-eslint/no-explicit-any
  /**
   * Autofocus select input on render.
   */
  autoFocus?: boolean;
  /**
   * Additional classes to add.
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
   * Visually hide the label.
   */
  hideLabel?: boolean;
  /**
   * If the input value is clearable programmatically.
   */
  isClearable?: boolean;
  /**
   * Include custom option in dropdown list.
   */
  isCreatable?: boolean;
  /**
   * If the input should be disabled and not focusable.
   */
  isDisabled?: boolean;
  /**
   * Is multi select enabled.
   */
  isMulti?: boolean;
  /**
   * The required and aria-required attributes on the input
   */
  isRequired?: boolean;
  /**
   * Select 'name' attribute.
   */
  name?: string;
  /**
   * A ref to portal the dropdown menu to. This is useful when the dropdown is located in a smaller container
   * and we want to avoid cutting off the menu.
   */
  menuPortalTarget?: HTMLElement;
  /**
   * Callback function to call on blur event.
   */
  onBlur?: (event: FocusEvent<HTMLElement>) => void;
  /**
   * Callback function to call on focus event.
   */
  onFocus?: (event: FocusEvent<HTMLElement>) => void;
  /**
   * Placeholder for input.
   */
  placeholder?: string;
  /**
   * Visual indicator that the field is required, that gets appended to the label
   */
  requiredIndicator?: ReactNode;
  /**
   * The size of the text input.
   */
  size?: TextInputSize;
}

type ReactSelectAsyncProps = AsyncCreatableProps<
  SelectOption,
  boolean,
  SelectGroupOptions
>;

type ControlledReactSelectProps =
  | 'aria-label'
  | 'aria-labelledby'
  | 'cacheOptions'
  | 'classNamePrefix'
  | 'components'
  | 'defaultOptions'
  | 'inputId'
  | 'loadOptions'
  | 'options'
  | 'styles';

type SelectInputBaseProps = SelectInputOwnProps &
  Omit<
    ReactSelectAsyncProps,
    keyof SelectInputOwnProps | ControlledReactSelectProps
  >;

type AsyncOptions = (
  inputValue: string
) => Promise<OptionsOrGroups<SelectOption, SelectGroupOptions>>;
export type AsyncSelectInputProps = SelectInputBaseProps & {
  /**
   * Load the input asynchronously.
   */
  isAsync: true;
  /**
   * Load options asynchronously.
   */
  options: AsyncOptions;
  /**
   * If cacheOptions is passed, then the loaded data will be cached.
   */
  cacheOptions?: ReactSelectAsyncProps['cacheOptions'];
  /**
   * The default set of options to show before the user starts searching.
   */
  defaultOptions?: ReactSelectAsyncProps['defaultOptions'];
};

export type SyncSelectInputProps = SelectInputBaseProps & {
  /**
   * Load the input synchronously.
   */
  isAsync?: false;
  /**
   * Options for dropdown list.
   */
  options: SelectInputOptions;
  cacheOptions?: never;
  defaultOptions?: never;
};

export type SelectInputProps = AsyncSelectInputProps | SyncSelectInputProps;

export function SelectInput(props: SelectInputProps): React.ReactElement {
  const {
    id,
    label,
    onChange,
    options,
    value,
    autoFocus = false,
    className = '',
    error = false,
    helpText,
    hideLabel = false,
    isClearable = false,
    isAsync = false,
    isCreatable = false,
    isDisabled = false,
    isMulti = false,
    isRequired = false,
    menuPortalTarget = null,
    name = '',
    onFocus = null,
    onBlur = null,
    placeholder = undefined,
    requiredIndicator = ' *',
    size = 'md',
    cacheOptions,
    defaultOptions,
    ...restProps
  } = props;

  const handleChange = (values: OnChangeValue<SelectOption, boolean>) => {
    const simulatedEventPayloadType: SimulatedEventPayloadType = {
      target: {
        name,
        value: values,
      },
    };

    onChange(simulatedEventPayloadType);
  };

  const handleFocus: FocusEventHandler<HTMLInputElement> = (e) => {
    if (onFocus) onFocus(e);
  };

  const handleBlur: FocusEventHandler<HTMLInputElement> = (e) => {
    if (onBlur) onBlur(e);
  };

  const errorMessageId = getErrorMessageId(id, error);
  const responsiveClasses = generateResponsiveClasses('size', size);

  const wrapperClasses = classNames(
    'hyphen-components__variables__form-control',
    'select-input-wrapper',
    className,
    ...responsiveClasses.map((c) => styles[c]),
    {
      [styles.disabled]: isDisabled,
    }
  );

  const inputClasses = classNames('react-select', { [styles.error]: error });

  const labelProps = {
    inputId: id,
    helpText,
    className: styles['select-input-label'],
    isDisabled,
    isFieldRequired: isRequired,
    requiredIndicator,
  };

  const ClearIndicator = (
    props: ClearIndicatorProps<SelectOption, boolean, SelectGroupOptions>
  ) => (
    <components.ClearIndicator {...props}>
      <Icon name="remove" />
    </components.ClearIndicator>
  );

  const Component =
    isCreatable && isAsync
      ? AsyncCreatableSelect
      : isCreatable
        ? CreatableSelect
        : isAsync
          ? AsyncSelect
          : Select;

  const selectOptions = isAsync
    ? {
        loadOptions: options as AsyncOptions,
        cacheOptions,
        defaultOptions,
      }
    : ({ options } as { options: SelectInputOptions });

  return (
    <Box width="100%" className={wrapperClasses}>
      {label && !hideLabel && <FormLabel {...labelProps}>{label}</FormLabel>}
      <Component
        {...restProps}
        {...selectOptions}
        inputId={id}
        aria-label={label}
        components={{ ClearIndicator, Input }}
        {...(error && { 'aria-invalid': true })}
        {...(errorMessageId && { 'aria-errormessage': errorMessageId })}
        aria-labelledby={label && !hideLabel ? `${id}Label` : undefined}
        className={inputClasses}
        classNamePrefix="react-select"
        placeholder={placeholder}
        isClearable={isClearable}
        isDisabled={isDisabled}
        isMulti={isMulti}
        menuPortalTarget={menuPortalTarget}
        name={name}
        autoFocus={autoFocus}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        styles={{
          menuPortal: (base) => ({
            ...base,
            zIndex: 'var(--size-z-index-popover)',
          }),
        }}
        value={value}
      />
      {error && typeof error !== 'boolean' && (
        <InputValidationMessage id={errorMessageId}>
          {error}
        </InputValidationMessage>
      )}
    </Box>
  );
}
