import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import {
  Sidebar,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from './Sidebar';

let mockIsMobile = false;

jest.mock('../../hooks/useIsMobile/useIsMobile', () => ({
  useIsMobile: () => mockIsMobile,
}));

describe('Sidebar', () => {
  afterEach(() => {
    mockIsMobile = false;
  });

  test('names the mobile drawer', () => {
    mockIsMobile = true;
    render(
      <SidebarProvider>
        <Sidebar>
          <div>Content</div>
        </Sidebar>
        <SidebarTrigger side="left" />
      </SidebarProvider>
    );

    fireEvent.click(screen.getByLabelText('Toggle left sidebar'));

    expect(screen.getByRole('dialog', { name: 'Sidebar' })).toBeInTheDocument();
  });

  test('toggles open state with trigger', () => {
    render(
      <SidebarProvider>
        <Sidebar data-testid="sidebar">
          <div>Content</div>
        </Sidebar>
        <SidebarTrigger side="left" />
      </SidebarProvider>
    );

    const sidebar = document.querySelector('[data-state]') as HTMLElement;
    expect(sidebar).toHaveAttribute('data-state', 'expanded');

    fireEvent.click(screen.getByLabelText('Toggle left sidebar'));
    expect(sidebar).toHaveAttribute('data-state', 'collapsed');
  });

  test('supports right side placement', () => {
    render(
      <SidebarProvider>
        <Sidebar side="right">
          <div>Content</div>
        </Sidebar>
      </SidebarProvider>
    );

    const sidebar = document.querySelector(
      '[data-side="right"]'
    ) as HTMLElement;
    expect(sidebar).toBeInTheDocument();
  });

  test('tracks left and right sidebars independently', () => {
    render(
      <SidebarProvider>
        <Sidebar side="left">
          <div>Left</div>
        </Sidebar>
        <Sidebar side="right">
          <div>Right</div>
        </Sidebar>
        <SidebarTrigger side="left" data-testid="left-trigger" />
        <SidebarTrigger side="right" data-testid="right-trigger" />
      </SidebarProvider>
    );

    const leftSidebar = document.querySelector(
      '[data-side="left"]'
    ) as HTMLElement;
    const rightSidebar = document.querySelector(
      '[data-side="right"]'
    ) as HTMLElement;

    expect(leftSidebar).toHaveAttribute('data-state', 'expanded');
    expect(rightSidebar).toHaveAttribute('data-state', 'expanded');

    fireEvent.click(screen.getByTestId('left-trigger'));
    expect(leftSidebar).toHaveAttribute('data-state', 'collapsed');
    expect(rightSidebar).toHaveAttribute('data-state', 'expanded');

    fireEvent.click(screen.getByTestId('right-trigger'));
    expect(rightSidebar).toHaveAttribute('data-state', 'collapsed');
  });

  test('toggles left sidebar with keyboard shortcut', () => {
    render(
      <SidebarProvider>
        <Sidebar side="left">
          <div>Left</div>
        </Sidebar>
        <Sidebar side="right">
          <div>Right</div>
        </Sidebar>
        <SidebarTrigger side="left" data-testid="left-trigger" />
        <SidebarTrigger side="right" data-testid="right-trigger" />
      </SidebarProvider>
    );

    const leftSidebar = document.querySelector(
      '[data-side="left"]'
    ) as HTMLElement;

    expect(leftSidebar).toHaveAttribute('data-state', 'expanded');

    fireEvent.keyDown(window, { key: '[' });
    expect(leftSidebar).toHaveAttribute('data-state', 'collapsed');
  });

  test('toggles right sidebar with keyboard shortcut', () => {
    render(
      <SidebarProvider>
        <Sidebar side="left">
          <div>Left</div>
        </Sidebar>
        <Sidebar side="right">
          <div>Right</div>
        </Sidebar>
        <SidebarTrigger side="left" data-testid="left-trigger" />
        <SidebarTrigger side="right" data-testid="right-trigger" />
      </SidebarProvider>
    );

    const rightSidebar = document.querySelector(
      '[data-side="right"]'
    ) as HTMLElement;

    expect(rightSidebar).toHaveAttribute('data-state', 'expanded');

    fireEvent.keyDown(window, { key: ']' });
    expect(rightSidebar).toHaveAttribute('data-state', 'collapsed');
  });

  test.each([
    ['Cmd', { metaKey: true }],
    ['Ctrl', { ctrlKey: true }],
  ])('leaves %s+[ and ] to the browser', (_label, modifier) => {
    render(
      <SidebarProvider>
        <Sidebar side="left">
          <div>Left</div>
        </Sidebar>
        <Sidebar side="right">
          <div>Right</div>
        </Sidebar>
      </SidebarProvider>
    );

    expect(fireEvent.keyDown(window, { key: '[', ...modifier })).toBe(true);
    expect(fireEvent.keyDown(window, { key: ']', ...modifier })).toBe(true);
    expect(document.querySelector('[data-side="left"]')).toHaveAttribute(
      'data-state',
      'expanded'
    );
    expect(document.querySelector('[data-side="right"]')).toHaveAttribute(
      'data-state',
      'expanded'
    );
  });

  test.each([
    ['AltGraph', { ctrlKey: true, altKey: true, modifierAltGraph: true }],
    ['Option', { altKey: true }],
  ])('toggles when [ is typed with %s', (_label, modifier) => {
    render(
      <SidebarProvider>
        <Sidebar side="left">
          <div>Left</div>
        </Sidebar>
      </SidebarProvider>
    );

    fireEvent.keyDown(window, { key: '[', ...modifier });
    expect(document.querySelector('[data-side="left"]')).toHaveAttribute(
      'data-state',
      'collapsed'
    );
  });

  test('calls onOpenChange callback when sidebar state changes', () => {
    const onOpenChange = jest.fn();
    render(
      <SidebarProvider onOpenChange={onOpenChange}>
        <Sidebar side="left" />
        <SidebarTrigger side="left" data-testid="left-trigger" />
      </SidebarProvider>
    );
    fireEvent.click(screen.getByTestId('left-trigger'));
    expect(onOpenChange).toHaveBeenCalledWith(false, 'left');
    fireEvent.click(screen.getByTestId('left-trigger'));
    expect(onOpenChange).toHaveBeenCalledWith(true, 'left');
  });

  test.each([
    ['input', <input aria-label="input-field" key="input" />],
    ['textarea', <textarea aria-label="textarea-field" key="textarea" />],
    ['select', <select aria-label="select-field" key="select" />],
    [
      'contenteditable',
      <div aria-label="editable-field" contentEditable key="contenteditable" />,
    ],
  ])('ignores keyboard shortcuts for %s elements', (label, field) => {
    render(
      <SidebarProvider>
        <Sidebar side="left">
          <div>Left</div>
        </Sidebar>
        {field}
      </SidebarProvider>
    );

    const leftSidebar = document.querySelector(
      '[data-side="left"]'
    ) as HTMLElement;

    expect(leftSidebar).toHaveAttribute('data-state', 'expanded');

    const target = screen.getByLabelText(/field/) as HTMLElement;
    if (label === 'contenteditable') {
      Object.defineProperty(target, 'isContentEditable', {
        configurable: true,
        value: true,
      });
    }
    fireEvent.keyDown(target, { key: '[' });
    expect(leftSidebar).toHaveAttribute('data-state', 'expanded');
  });

  test('avoids re-rendering right consumers when left toggles', () => {
    const onRender = jest.fn();
    const RightConsumer = React.memo(
      ({ onRender: onRenderProp }: { onRender: jest.Mock }) => {
        useSidebar('right');
        onRenderProp();
        return null;
      }
    );

    render(
      <SidebarProvider>
        <Sidebar side="left" />
        <Sidebar side="right" />
        <RightConsumer onRender={onRender} />
        <SidebarTrigger side="left" data-testid="left-trigger" />
        <SidebarTrigger side="right" data-testid="right-trigger" />
      </SidebarProvider>
    );

    expect(onRender).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('left-trigger'));
    expect(onRender).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('right-trigger'));
    expect(onRender).toHaveBeenCalledTimes(2);
  });
});
