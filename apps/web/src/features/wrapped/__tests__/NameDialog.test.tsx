import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import NameDialog from '../components/NameDialog';

const renderDialog = () => {
  const onSubmit = vi.fn();
  const onSkip = vi.fn();
  const onDismiss = vi.fn();
  render(
    <NameDialog onSubmit={onSubmit} onSkip={onSkip} onDismiss={onDismiss} />,
  );
  return { onSubmit, onSkip, onDismiss };
};

const nameInput = () => screen.getByRole('textbox', { name: /every card/i });
const submitButton = () => screen.getByRole('button', { name: "Let's go" });

describe('NameDialog', () => {
  it('asks for the name with the input focused', () => {
    renderDialog();

    expect(
      screen.getByRole('dialog', { name: "What's your name?" }),
    ).toBeInTheDocument();
    expect(nameInput()).toHaveFocus();
  });

  it('cannot be submitted empty or blank', async () => {
    const { onSubmit } = renderDialog();
    expect(submitButton()).toBeDisabled();

    await userEvent.type(nameInput(), '   {Enter}');

    expect(submitButton()).toBeDisabled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits the trimmed name with the button', async () => {
    const { onSubmit } = renderDialog();

    await userEvent.type(nameInput(), '  Ada Lovelace ');
    await userEvent.click(submitButton());

    expect(onSubmit).toHaveBeenCalledWith('Ada Lovelace');
  });

  it('submits with Enter', async () => {
    const { onSubmit } = renderDialog();

    await userEvent.type(nameInput(), 'Ada{Enter}');

    expect(onSubmit).toHaveBeenCalledWith('Ada');
  });

  it('limits the name to 40 characters', () => {
    renderDialog();

    expect(nameInput()).toHaveAttribute('maxLength', '40');
  });

  it('offers "Don\'t use my name" first, before "Let\'s go"', async () => {
    const { onSkip, onSubmit } = renderDialog();
    const buttons = screen.getAllByRole('button');

    expect(buttons.map((button) => button.textContent)).toEqual([
      "Don't use my name",
      "Let's go",
    ]);
    await userEvent.click(buttons[0]);

    expect(onSkip).toHaveBeenCalledOnce();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('dismisses on Escape without submitting', async () => {
    const { onSubmit, onDismiss } = renderDialog();

    await userEvent.keyboard('{Escape}');

    expect(onDismiss).toHaveBeenCalledOnce();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
