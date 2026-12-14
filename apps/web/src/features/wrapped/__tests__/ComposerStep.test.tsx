import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ComposerStep from '../components/ComposerStep';
import { SHARE_ACTIONS } from '../utils/shareActions';

const action = (id: string) =>
  SHARE_ACTIONS.find((candidate) => candidate.id === id)!;

describe('ComposerStep', () => {
  it('tells the user to allow the downloads for images', () => {
    render(
      <ComposerStep
        action={action('instagram')}
        cardCount={13}
        onBack={vi.fn()}
      />,
    );

    expect(
      screen.getByText('Your 13 cards are downloading.'),
    ).toBeInTheDocument();
    expect(screen.getByText(/choose Allow/)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Open Instagram' }),
    ).toBeInTheDocument();
  });

  it('explains how to attach the PDF', () => {
    render(
      <ComposerStep
        action={action('linkedin-pdf')}
        cardCount={13}
        onBack={vi.fn()}
      />,
    );

    expect(
      screen.getByText('Your carousel PDF is downloading.'),
    ).toBeInTheDocument();
    expect(screen.getByText(/Add a document/)).toBeInTheDocument();
  });

  it('goes back', async () => {
    const onBack = vi.fn();
    render(
      <ComposerStep
        action={action('facebook')}
        cardCount={2}
        onBack={onBack}
      />,
    );

    await userEvent.click(
      screen.getByRole('button', { name: 'Other options' }),
    );

    expect(onBack).toHaveBeenCalledOnce();
  });
});
