import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ConfirmDialog from '../components/ConfirmDialog';

const renderDialog = (kicker?: string) => {
  const onConfirm = vi.fn();
  const onCancel = vi.fn();
  render(
    <ConfirmDialog
      kicker={kicker}
      title="Back to basic?"
      confirmLabel="Yup"
      cancelLabel="Nope"
      onConfirm={onConfirm}
      onCancel={onCancel}
    />,
  );
  return { onConfirm, onCancel };
};

describe('ConfirmDialog', () => {
  it('is labelled by its title', () => {
    renderDialog();

    expect(
      screen.getByRole('dialog', { name: 'Back to basic?' }),
    ).toBeInTheDocument();
  });

  it('shows a kicker when given', () => {
    renderDialog('Top countries');

    expect(screen.getByText('Top countries')).toHaveClass(
      'wrapped-dialog-kicker',
    );
  });

  it('omits the kicker when not given', () => {
    renderDialog();

    expect(document.querySelector('.wrapped-dialog-kicker')).toBeNull();
  });

  it('focuses the safe (cancel) choice first', () => {
    renderDialog();

    expect(screen.getByRole('button', { name: 'Nope' })).toHaveFocus();
  });

  it('confirms with the confirm button', async () => {
    const { onConfirm, onCancel } = renderDialog();

    await userEvent.click(screen.getByRole('button', { name: 'Yup' }));

    expect(onConfirm).toHaveBeenCalledOnce();
    expect(onCancel).not.toHaveBeenCalled();
  });

  it('cancels with the cancel button', async () => {
    const { onConfirm, onCancel } = renderDialog();

    await userEvent.click(screen.getByRole('button', { name: 'Nope' }));

    expect(onCancel).toHaveBeenCalledOnce();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('cancels on Escape', async () => {
    const { onCancel } = renderDialog();

    await userEvent.keyboard('{Escape}');

    expect(onCancel).toHaveBeenCalledOnce();
  });

  it('cancels on a backdrop click but not a click inside the dialog', async () => {
    const { onCancel } = renderDialog();

    await userEvent.click(screen.getByText('Back to basic?'));
    expect(onCancel).not.toHaveBeenCalled();

    await userEvent.click(
      document.querySelector('.wrapped-dialog-backdrop') as HTMLElement,
    );
    expect(onCancel).toHaveBeenCalledOnce();
  });
});
