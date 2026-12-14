import { StrictMode } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useDialogDismiss } from '../hooks/useDialogDismiss';

const Dialog = ({ onDismiss }: { onDismiss: () => void }) => {
  useDialogDismiss(onDismiss);
  return <button autoFocus>inside</button>;
};

describe('useDialogDismiss', () => {
  it('dismisses on Escape only', async () => {
    const onDismiss = vi.fn();
    render(<Dialog onDismiss={onDismiss} />);

    await userEvent.keyboard('{Enter}');
    expect(onDismiss).not.toHaveBeenCalled();

    await userEvent.keyboard('{Escape}');
    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it('lets only the topmost of stacked dialogs answer Escape', async () => {
    const below = vi.fn();
    const above = vi.fn();
    render(<Dialog onDismiss={below} />);
    render(<Dialog onDismiss={above} />);

    await userEvent.keyboard('{Escape}');

    expect(above).toHaveBeenCalledOnce();
    expect(below).not.toHaveBeenCalled();
  });

  it('hands Escape back to the dialog below once the top one closes', async () => {
    const below = vi.fn();
    render(<Dialog onDismiss={below} />);
    const { unmount } = render(<Dialog onDismiss={() => {}} />);

    unmount();
    await userEvent.keyboard('{Escape}');

    expect(below).toHaveBeenCalledOnce();
  });

  it('calls the latest handler after a re-render', async () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = render(<Dialog onDismiss={first} />);

    rerender(<Dialog onDismiss={second} />);
    await userEvent.keyboard('{Escape}');

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledOnce();
  });

  it('gives focus back to the opener on unmount', async () => {
    render(<button>opener</button>);
    const opener = screen.getByRole('button', { name: 'opener' });
    opener.focus();

    const { unmount } = render(<Dialog onDismiss={() => {}} />);
    expect(screen.getByRole('button', { name: 'inside' })).toHaveFocus();

    unmount();
    await waitFor(() => expect(opener).toHaveFocus());
  });

  it('keeps focus inside a dialog that survives a StrictMode remount', async () => {
    render(<button>opener</button>);
    const opener = screen.getByRole('button', { name: 'opener' });
    opener.focus();

    render(
      <StrictMode>
        <Dialog onDismiss={() => {}} />
      </StrictMode>,
    );
    const inside = screen.getByRole('button', { name: 'inside' });

    await new Promise((resolve) => setTimeout(resolve));
    expect(inside).toHaveFocus();
  });

  it('leaves focus alone when something else took it on close', async () => {
    render(
      <>
        <button>opener</button>
        <button>elsewhere</button>
      </>,
    );
    const opener = screen.getByRole('button', { name: 'opener' });
    const elsewhere = screen.getByRole('button', { name: 'elsewhere' });
    opener.focus();

    const { unmount } = render(<Dialog onDismiss={() => {}} />);
    unmount();
    elsewhere.focus();

    await new Promise((resolve) => setTimeout(resolve));
    expect(elsewhere).toHaveFocus();
  });
});
