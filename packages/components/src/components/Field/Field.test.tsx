import React from 'react';
import { render, screen } from '@testing-library/react';
import { SelectInputInset } from '../SelectInputInset/SelectInputInset';
import { SelectInputNative } from '../SelectInputNative/SelectInputNative';
import { TextareaInput } from '../TextareaInput/TextareaInput';
import { TextareaInputInset } from '../TextareaInputInset/TextareaInputInset';
import { TextInput } from '../TextInput/TextInput';
import { TextInputInset } from '../TextInputInset/TextInputInset';
import { FieldAffix, FieldBox } from './Field';

const onChange = () => undefined;
const options = [{ value: '1', label: 'One' }];
const common = { id: 'field', label: 'Name', onChange, value: '' };

// One stylesheet serves all of these, so they must agree on its class names.
const fields = [
  {
    name: 'TextInput',
    kinds: [],
    render: (props: object) => <TextInput {...common} {...props} />,
  },
  {
    name: 'TextInputInset',
    kinds: ['inset'],
    render: (props: object) => <TextInputInset {...common} {...props} />,
  },
  {
    name: 'TextareaInput',
    kinds: ['textarea'],
    render: (props: object) => <TextareaInput {...common} {...props} />,
  },
  {
    name: 'TextareaInputInset',
    kinds: ['textarea', 'inset'],
    render: (props: object) => <TextareaInputInset {...common} {...props} />,
  },
  {
    name: 'SelectInputNative',
    kinds: ['select'],
    render: (props: object) => (
      <SelectInputNative {...common} options={options} {...props} />
    ),
  },
  {
    name: 'SelectInputInset',
    kinds: ['select', 'inset'],
    render: (props: object) => (
      <SelectInputInset {...common} options={options} {...props} />
    ),
  },
];

describe.each(fields)('$name uses the shared field', (field) => {
  const setup = (props: object = {}) => {
    const { container } = render(field.render(props));
    return {
      box: container.querySelector('.field') as HTMLElement,
      control: screen.getByLabelText(/Name/),
    };
  };

  test('puts the control in the box, with the right variant', () => {
    const { box, control } = setup();
    const variants = ['inset', 'select', 'textarea'].filter((name) =>
      box.classList.contains(name)
    );

    expect(box).toContainElement(control);
    expect(control).toHaveClass('control');
    expect(variants.sort()).toEqual([...field.kinds].sort());
  });

  test('applies responsive sizes to the box', () => {
    const { box } = setup({ size: { base: 'md', tablet: 'lg' } });

    expect(box).toHaveClass('size-md', 'size-lg-tablet');
  });

  // FormControl and InsetField clone their children when there is more than
  // one, which must not remove the box's own classes.
  test('keeps its classes and links the message when there is an error', () => {
    const { box, control } = setup({ error: 'Required' });

    expect(box).toHaveClass('field', 'size-md', 'error');
    expect(control).toBeInvalid();
    expect(control).toHaveAccessibleDescription('Required');
  });

  test('marks the box and the control as disabled', () => {
    const { box, control } = setup({ isDisabled: true });

    expect(box).toHaveClass('disabled');
    expect(control).toBeDisabled();
  });
});

test('field parts merge a className', () => {
  const { container } = render(
    <FieldBox control="text" className="from-parent">
      <FieldAffix position="prefix" className="from-parent">
        $
      </FieldAffix>
    </FieldBox>
  );

  expect(container.firstChild).toHaveClass('field', 'from-parent');
  expect(screen.getByText('$')).toHaveClass('prefix', 'from-parent');
});
