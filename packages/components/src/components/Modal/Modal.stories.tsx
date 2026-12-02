import React, { useId, useRef, useState } from 'react';
import { Modal } from './Modal';
import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite';
import { TextInput } from '../TextInput/TextInput';
import { TextareaInput } from '../TextareaInput/TextareaInput';
import { Button } from '../Button/Button';
import { useOpenClose } from '../../hooks/useOpenClose/useOpenClose';
import { userEvent, within, expect } from 'storybook/test';

const meta: Meta<typeof Modal> = {
  title: 'Components/Modal',
  component: Modal,
};

export default meta;
type Story = StoryObj<typeof Modal>;

function ExampleBody({
  children,
  bodyLabel,
}: {
  children?: React.ReactNode;
  bodyLabel?: string;
}) {
  const id = useId();
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');

  return (
    <Modal.Body
      gap="xl"
      role={bodyLabel ? 'region' : undefined}
      aria-label={bodyLabel}
    >
      <TextInput
        id={`${id}-name`}
        label="Name"
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      {children}
      <TextareaInput
        id={`${id}-notes`}
        label="Notes"
        value={notes}
        onChange={(event) => setNotes(event.target.value)}
      />
    </Modal.Body>
  );
}

export const BasicUsage = () => {
  const {
    isOpen: isModalOpen,
    handleOpen: openModal,
    handleClose: closeModal,
  } = useOpenClose();

  return (
    <>
      <Button variant="primary" onClick={openModal}>
        Show Modal
      </Button>
      <Modal
        ariaLabelledBy="titleBasic"
        isOpen={isModalOpen}
        onDismiss={closeModal}
      >
        <Modal.Header
          id="titleBasic"
          title="The Modal Title"
          onDismiss={closeModal}
        >
          additional content in header
        </Modal.Header>
        <ExampleBody />
        <Modal.Footer>
          <Button variant="secondary" onClick={closeModal} shadow="sm">
            Cancel
          </Button>
          <Button variant="primary" shadow="sm">
            Primary Action
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export const OpenModal: Story = {
  play: async ({ canvasElement, mount }) => {
    await mount(<BasicUsage />);
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByText('Show Modal'));

    const dialog = await within(canvasElement.ownerDocument.body).findByRole(
      'dialog'
    );
    await expect(canvasElement).not.toContainElement(dialog);
    const name = within(dialog).getByRole('textbox', { name: 'Name' });
    const notes = within(dialog).getByRole('textbox', { name: 'Notes' });
    await userEvent.type(name, 'Alex');
    await userEvent.tab();
    await expect(notes).toHaveFocus();
    await userEvent.type(notes, 'Profile updated');
    await expect(name).toHaveValue('Alex');
    await expect(notes).toHaveValue('Profile updated');
  },
};

export const BodyAndFooter = () => {
  const {
    isOpen: isModalOpen,
    handleOpen: openModal,
    handleClose: closeModal,
  } = useOpenClose();
  return (
    <div>
      <Button variant="primary" onClick={openModal}>
        Show Modal With Body and Footer
      </Button>
      <Modal
        ariaLabelledBy="titleFooterBody"
        isOpen={isModalOpen}
        onDismiss={closeModal}
        style={{ maxHeight: 'min(70dvh, 28rem)' }}
      >
        <Modal.Header
          id="titleFooterBody"
          title="Review incident handoff"
          onDismiss={closeModal}
        />
        <ExampleBody bodyLabel="Handoff details">
          <section aria-label="Handoff checklist">
            <h3>Handoff checklist</h3>
            <ol>
              {[
                'Record when the first customer report arrived.',
                'Identify the affected services and regions.',
                'Link the alert that triggered the investigation.',
                'Summarize the impact on customers.',
                'List the deployments that preceded the incident.',
                'Describe the mitigation that is currently in place.',
                'Record the time the mitigation took effect.',
                'Link the dashboard used to confirm recovery.',
                'Note any alerts that are still firing.',
                'List the remaining recovery tasks.',
                'Assign an owner to each follow-up task.',
                'Confirm who will send the next customer update.',
              ].map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          </section>
        </ExampleBody>
        <Modal.Footer
          borderWidth="sm 0 0"
          borderColor="subtle"
          padding="lg 0 0"
        >
          <Button variant="secondary" onClick={closeModal}>
            Cancel
          </Button>
          <Button variant="primary" onClick={closeModal}>
            Done
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

BodyAndFooter.play = async ({ canvasElement }: StoryContext) => {
  const canvas = within(canvasElement);
  await userEvent.click(
    canvas.getByRole('button', { name: 'Show Modal With Body and Footer' })
  );
  const dialog = await within(canvasElement.ownerDocument.body).findByRole(
    'dialog'
  );
  const modal = within(dialog);
  const body = modal.getByRole('region', { name: 'Handoff details' });
  const heading = modal.getByRole('heading', {
    name: 'Review incident handoff',
  });
  const done = modal.getByRole('button', { name: 'Done' });
  const topInDialog = (element: HTMLElement) =>
    element.getBoundingClientRect().top - dialog.getBoundingClientRect().top;
  const headerTop = topInDialog(heading);
  const footerTop = topInDialog(done);

  body.scrollTop = body.scrollHeight;
  await expect(body.scrollTop).toBeGreaterThan(0);
  await expect(dialog.scrollHeight - dialog.clientHeight).toBeLessThanOrEqual(
    1
  );
  await expect(topInDialog(heading)).toBeCloseTo(headerTop, 1);
  await expect(topInDialog(done)).toBeCloseTo(footerTop, 1);
  await userEvent.click(done);
};

export const DarkScrollbar: Story = {
  globals: { theme: 'dark' },
  render: BodyAndFooter,
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole('button', {
        name: 'Show Modal With Body and Footer',
      })
    );
    const body = await within(canvasElement.ownerDocument.body).findByRole(
      'region',
      { name: 'Handoff details' }
    );
    await expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
  },
};

export const CloseButton = () => {
  const {
    isOpen: isModalOpen,
    handleOpen: openModal,
    handleClose: closeModal,
  } = useOpenClose();
  return (
    <div>
      <Button variant="primary" onClick={openModal}>
        Show Modal With Close Button
      </Button>
      <Modal
        ariaLabel="modal with close button"
        isOpen={isModalOpen}
        onDismiss={closeModal}
      >
        <Modal.Header id="header" onDismiss={closeModal} />
        <ExampleBody />
      </Modal>
    </div>
  );
};

export const WithoutHeader = () => {
  const {
    isOpen: isModalOpen,
    handleOpen: openModal,
    handleClose: closeModal,
  } = useOpenClose();
  return (
    <div>
      <Button variant="primary" onClick={openModal}>
        Show Modal Without Header
      </Button>
      <Modal
        ariaLabel="Modal without a header"
        isOpen={isModalOpen}
        onDismiss={closeModal}
      >
        <ExampleBody />
        <Modal.Footer>
          <Button variant="secondary" onClick={closeModal} shadow="sm">
            Cancel
          </Button>
          <Button variant="primary" shadow="sm">
            Primary Action
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export const FullscreenMobile = () => {
  const {
    isOpen: isModalOpen,
    handleOpen: openModal,
    handleClose: closeModal,
  } = useOpenClose();
  return (
    <div>
      <Button variant="primary" onClick={openModal}>
        Show Fullscreen On Mobile Modal
      </Button>
      <Modal
        ariaLabelledBy="titleFullscreen"
        fullScreenMobile
        isOpen={isModalOpen}
        onDismiss={closeModal}
      >
        <Modal.Header
          id="titleFullscreen"
          title="Fullscreen Modal on Mobile"
          onDismiss={closeModal}
        />
        <ExampleBody />
        <Modal.Footer>
          <Button variant="secondary" onClick={closeModal} shadow="sm">
            Cancel
          </Button>
          <Button variant="primary" shadow="sm">
            Primary Action
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export const MaxWidth = () => {
  const {
    isOpen: isModalOpen,
    handleOpen: openModal,
    handleClose: closeModal,
  } = useOpenClose();
  const ref = useRef(null);

  return (
    <div>
      <Button variant="primary" onClick={openModal}>
        Open Max Width Modal
      </Button>
      <Modal
        ariaLabelledBy="titleFooterBody"
        isOpen={isModalOpen}
        onDismiss={closeModal}
        maxWidth={{ tablet: '8xl', desktop: '9xl' }}
        initialFocusRef={ref}
      >
        <Modal.Header
          id="titleFooterBody"
          title="The Modal Title"
          onDismiss={closeModal}
        />
        <ExampleBody />
        <Modal.Footer>
          <Button
            variant="secondary"
            ref={ref}
            onClick={closeModal}
            shadow="sm"
          >
            Cancel
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};
