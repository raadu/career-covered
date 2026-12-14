import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import CardToolDialog from '../components/CardToolDialog';
import { sampleDeck } from '../data/sampleDeck';
import type { EditorTool } from '../hooks/useOpenCardEditor';
import type { WrappedCardData } from '../types';

const cardById = (id: string) =>
  sampleDeck.cards.find((card) => card.id === id) as WrappedCardData;

const renderTool = (tool: EditorTool, cardId: string) =>
  render(
    <CardToolDialog
      tool={tool}
      card={cardById(cardId)}
      onPickMonth={vi.fn()}
      onSaveLinks={vi.fn()}
      onDismiss={vi.fn()}
    />,
  );

describe('CardToolDialog', () => {
  it('opens the month picker on the chart card, on its busiest month', () => {
    renderTool('month', 'busiest-month');

    expect(
      screen.getByRole('dialog', { name: 'Pick your month' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'October' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('opens the links popup on the contact card', () => {
    renderTool('links', 'contact');

    expect(
      screen.getByRole('dialog', { name: 'Your links' }),
    ).toBeInTheDocument();
  });

  it('opens nothing for a card without that tool', () => {
    renderTool('month', 'contact');
    renderTool('links', 'busiest-month');

    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
