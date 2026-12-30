import React from 'react';
import { render } from '@testing-library/react';
import { CardSection } from './CardSection';

describe('Card/CardSection', () => {
  test('2xl padding class is applied by default', () => {
    const { container } = render(<CardSection>Test Card</CardSection>);
    expect(container.children[0].classList).toContain('p-2xl');
  });

  test('is subdued', () => {
    const { container } = render(<CardSection subdued>subdued</CardSection>);
    expect(container.children[0].classList).toContain(
      'background-color-secondary'
    );
  });

  test('an explicit background wins over subdued', () => {
    const { container } = render(
      <CardSection subdued background="tertiary">
        subdued
      </CardSection>
    );
    expect(container.children[0].classList).toContain(
      'background-color-tertiary'
    );
    expect(container.children[0].classList).not.toContain(
      'background-color-secondary'
    );
  });

  test('title is rendered as h4 if defined as a string', () => {
    const { container } = render(<CardSection title="section title" />);
    expect(container.getElementsByTagName('h4')).toHaveLength(1);
  });

  test('title is rendered as node if defined as a node', () => {
    const { container } = render(
      <CardSection title={<h1>section title node</h1>} />
    );
    expect(container.getElementsByTagName('h1')).toHaveLength(1);
  });
});
