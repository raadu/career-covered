import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MonthPickerDialog from '../components/MonthPickerDialog';

const renderPicker = (selected = 9) => {
  const onPick = vi.fn();
  const onDismiss = vi.fn();
  render(
    <MonthPickerDialog
      selected={selected}
      onPick={onPick}
      onDismiss={onDismiss}
    />,
  );
  return { onPick, onDismiss };
};

describe('MonthPickerDialog', () => {
  it('lists all twelve months in a scrolling wheel', () => {
    renderPicker();

    expect(
      screen.getByRole('dialog', { name: 'Pick your month' }),
    ).toBeInTheDocument();
    const months = screen.getAllByRole('button');
    expect(months.map((month) => month.textContent)).toEqual([
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ]);
    expect(months[0].parentElement).toHaveClass('month-wheel');
  });

  it('opens on the current month, marked and focused', () => {
    renderPicker(9);
    const october = screen.getByRole('button', { name: 'October' });

    expect(october).toHaveAttribute('aria-pressed', 'true');
    expect(october).toHaveClass('is-selected');
    expect(october).toHaveFocus();
    expect(screen.getByRole('button', { name: 'May' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('picks the clicked month', async () => {
    const { onPick } = renderPicker();

    await userEvent.click(screen.getByRole('button', { name: 'March' }));

    expect(onPick).toHaveBeenCalledWith(2);
  });

  it('dismisses on Escape without picking', async () => {
    const { onPick, onDismiss } = renderPicker();

    await userEvent.keyboard('{Escape}');

    expect(onDismiss).toHaveBeenCalledOnce();
    expect(onPick).not.toHaveBeenCalled();
  });
});
