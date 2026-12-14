import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FormatToggle from '../components/FormatToggle';

describe('FormatToggle', () => {
  it('marks the current format as pressed', () => {
    render(<FormatToggle value="slide" onChange={() => {}} />);

    expect(screen.getByRole('button', { name: 'Slide' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Story' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('reports the chosen format', async () => {
    const onChange = vi.fn();
    render(<FormatToggle value="story" onChange={onChange} />);

    await userEvent.click(screen.getByRole('button', { name: 'Slide' }));

    expect(onChange).toHaveBeenCalledWith('slide');
  });
});
