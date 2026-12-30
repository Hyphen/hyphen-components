import React from 'react';
import { render, screen } from '@testing-library/react';
import { CheckboxInput } from '../CheckboxInput/CheckboxInput';
import { RadioGroup } from '../RadioGroup/RadioGroup';
import { SelectInput } from '../SelectInput/SelectInput';
import { SelectInputInset } from '../SelectInputInset/SelectInputInset';
import { SelectInputNative } from '../SelectInputNative/SelectInputNative';
import { Switch } from '../Switch/Switch';
import { TextareaInput } from '../TextareaInput/TextareaInput';
import { TextareaInputInset } from '../TextareaInputInset/TextareaInputInset';
import { TextInput } from '../TextInput/TextInput';
import { TextInputInset } from '../TextInputInset/TextInputInset';
import { TimePicker } from '../TimePicker/TimePicker';
import { ToggleGroup, ToggleGroupItem } from '../ToggleGroup/ToggleGroup';

const message = 'Choose a valid value';
const field = { id: 'field', label: 'Field', onChange: () => {} };
const options = [{ id: 'one', value: '1', label: 'One' }];

type Error = React.ReactNode;

const inputs: [string, string, (error: Error) => React.ReactElement][] = [
  ['TextInput', 'textbox', (e) => <TextInput {...field} value="" error={e} />],
  [
    'TextInputInset',
    'textbox',
    (e) => <TextInputInset {...field} value="" error={e} />,
  ],
  [
    'TextareaInput',
    'textbox',
    (e) => <TextareaInput {...field} value="" error={e} />,
  ],
  [
    'TextareaInputInset',
    'textbox',
    (e) => <TextareaInputInset {...field} value="" error={e} />,
  ],
  [
    'SelectInput',
    'combobox',
    (e) => (
      <SelectInput {...field} options={options} value={options[0]} error={e} />
    ),
  ],
  [
    'SelectInputInset',
    'combobox',
    (e) => (
      <SelectInputInset {...field} options={options} value="1" error={e} />
    ),
  ],
  [
    'SelectInputNative',
    'combobox',
    (e) => (
      <SelectInputNative {...field} options={options} value="1" error={e} />
    ),
  ],
  [
    'TimePicker',
    'combobox',
    (e) => <TimePicker {...field} value="" error={e} />,
  ],
  [
    'CheckboxInput',
    'checkbox',
    (e) => <CheckboxInput {...field} isChecked={false} error={e} />,
  ],
  [
    'Switch',
    'checkbox',
    (e) => <Switch {...field} isChecked={false} error={e} />,
  ],
];

const groups: [string, string, (error: Error) => React.ReactElement][] = [
  [
    'RadioGroup',
    'group',
    (e) => (
      <RadioGroup
        name="radio"
        title="Radio"
        onChange={() => {}}
        options={options}
        error={e}
      />
    ),
  ],
  [
    'ToggleGroup',
    'radiogroup',
    (e) => (
      <ToggleGroup type="single" error={e}>
        <ToggleGroupItem value="1">One</ToggleGroupItem>
      </ToggleGroup>
    ),
  ],
];

describe('Field error descriptions', () => {
  test.each(inputs)('%s is described by its error', (_, role, renderField) => {
    const { rerender } = render(renderField(message));

    expect(screen.getByRole(role)).toHaveAccessibleDescription(message);
    expect(screen.getByRole(role)).toBeInvalid();

    rerender(renderField(true));
    expect(screen.getByRole(role)).toHaveAccessibleDescription('');
    expect(screen.getByRole(role)).toBeInvalid();

    rerender(renderField(undefined));
    expect(screen.getByRole(role)).toHaveAccessibleDescription('');
    expect(screen.getByRole(role)).not.toHaveAttribute('aria-invalid', 'true');
  });

  test.each(groups)('%s is described by its error', (_, role, renderGroup) => {
    const { rerender } = render(renderGroup(message));
    expect(screen.getByRole(role)).toHaveAccessibleDescription(message);

    rerender(renderGroup(undefined));
    expect(screen.getByRole(role)).not.toHaveAttribute('aria-describedby');
  });

  test('keeps a description passed by the caller', () => {
    render(
      <>
        <TextInput
          {...field}
          value=""
          error={message}
          inputProps={{ 'aria-describedby': 'hint' }}
        />
        <p id="hint">Hint</p>
      </>
    );

    expect(screen.getByRole('textbox')).toHaveAccessibleDescription(
      `Hint ${message}`
    );
  });

  test('SelectInput keeps the react-select placeholder description', () => {
    render(
      <SelectInput
        {...field}
        options={options}
        value={null}
        placeholder="Pick one"
        error={message}
      />
    );

    expect(screen.getByRole('combobox')).toHaveAccessibleDescription(
      `Pick one ${message}`
    );
  });
});
