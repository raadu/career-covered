import { describe, it, expect, vi } from 'vitest';
import { editorStub } from './editorStub';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MonthPickText from '../components/MonthPickText';
import { CardEditingContext } from '../context/CardEditingContext';

describe('MonthPickText', () => {
  it('shows the month as plain text outside editing', () => {
    render(<MonthPickText text="October" />);

    expect(screen.getByText('October')).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('opens the month picker on the open card', async () => {
    const pickMonth = vi.fn();
    const { container } = render(
      <CardEditingContext.Provider value={editorStub({ pickMonth })}>
        <MonthPickText text="October" />
      </CardEditingContext.Provider>,
    );

    await userEvent.click(
      screen.getByRole('button', {
        name: 'Busiest month: October. Change month',
      }),
    );

    expect(pickMonth).toHaveBeenCalledOnce();
    expect(container.querySelector('.text-caret')).not.toBeNull();
  });
});
