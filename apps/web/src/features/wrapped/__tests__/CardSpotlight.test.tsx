import { describe, it, expect, vi } from 'vitest';
import { editorStub } from './editorStub';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CardSpotlight from '../components/CardSpotlight';
import { sampleDeck } from '../data/sampleDeck';
import type { CardFormat } from '../types';
import { stubMeasuredResizeObserver } from './measuredResizeObserver';

stubMeasuredResizeObserver();

const card = sampleDeck.cards[0];

const renderSpotlight = ({
  format = 'story' as CardFormat,
  isDisabled = false,
} = {}) => {
  const onFormatChange = vi.fn();
  const onClose = vi.fn();
  const editor = editorStub();
  render(
    <CardSpotlight
      card={card}
      deck={sampleDeck}
      format={format}
      position={3}
      total={12}
      isDisabled={isDisabled}
      onFormatChange={onFormatChange}
      editor={editor}
      onClose={onClose}
    />,
  );
  return { onFormatChange, onClose, editor };
};

const dialog = () => screen.getByRole('dialog', { name: 'Jobs applied card' });

describe('CardSpotlight', () => {
  it('shows the card in the chosen format, with its position', () => {
    renderSpotlight({ format: 'slide' });

    expect(dialog()).toHaveClass('is-slide');
    expect(screen.getByRole('region')).toHaveClass('card', 'slide');
    expect(screen.getByText('03 / 12')).toBeInTheDocument();
  });

  it('takes focus when it opens', () => {
    renderSpotlight();

    expect(dialog()).toHaveFocus();
  });

  it('switches format with its own toggle', async () => {
    const { onFormatChange, onClose } = renderSpotlight();

    await userEvent.click(screen.getByRole('button', { name: 'Slide' }));

    expect(onFormatChange).toHaveBeenCalledWith('slide');
    expect(onClose).not.toHaveBeenCalled();
  });

  it('stays open when the card is clicked', async () => {
    const { onClose } = renderSpotlight();

    await userEvent.click(screen.getByRole('region'));

    expect(onClose).not.toHaveBeenCalled();
  });

  it('closes when clicked outside the card', async () => {
    const { onClose } = renderSpotlight();

    await userEvent.click(
      document.querySelector('.spotlight-backdrop') as HTMLElement,
    );

    expect(onClose).toHaveBeenCalledOnce();
  });

  it('closes on Escape', async () => {
    const { onClose } = renderSpotlight();

    await userEvent.keyboard('{Escape}');

    expect(onClose).toHaveBeenCalledOnce();
  });

  it('shows a caret at the start of every editable text field', () => {
    renderSpotlight();
    const caretFields = [...dialog().querySelectorAll('.text-caret')].map(
      (caret) => caret.parentElement?.textContent,
    );

    expect(caretFields).toEqual([
      'Job Search Wrapped',
      '2026',
      'Jobs applied',
      '1,217',
      'applications sent this year',
      'Rejections',
      '253',
      'Ghosted',
      '964',
      'Raiyad Raad',
    ]);
  });

  it('makes every text field editable and reports edits by field', () => {
    const { editor } = renderSpotlight();
    const fields = dialog().querySelectorAll<HTMLElement>('.editable-field');
    expect(fields).toHaveLength(10);
    fields.forEach((field) =>
      expect(field).toHaveAttribute('contenteditable', 'plaintext-only'),
    );

    const kicker = dialog().querySelector(
      '.kicker .editable-field',
    ) as HTMLElement;
    kicker.textContent = 'Jobs chased';
    fireEvent.input(kicker);

    expect(editor.editText).toHaveBeenCalledWith('kicker', 'Jobs chased');
  });

  it('leaves the generated card index without a caret', () => {
    renderSpotlight();

    expect(screen.getByText('03 / 12').querySelector('.text-caret')).toBeNull();
  });

  it('keeps a disabled card in black and white', () => {
    renderSpotlight({ isDisabled: true });

    expect(dialog()).toHaveClass('is-disabled');
  });
});
