import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ThemePicker from '../components/ThemePicker';

describe('ThemePicker', () => {
  it('shows one radio per theme with the current one checked', () => {
    render(<ThemePicker value="linkedin" onChange={vi.fn()} />);

    const radios = screen.getAllByRole('radio');
    expect(radios.map((radio) => radio.getAttribute('aria-label'))).toEqual([
      'Classic theme',
      'LinkedIn theme',
      'Riso print theme',
    ]);
    expect(radios.map((radio) => radio.getAttribute('aria-checked'))).toEqual([
      'false',
      'true',
      'false',
    ]);
  });

  it('reports the picked theme', async () => {
    const onChange = vi.fn();
    render(<ThemePicker value="classic" onChange={onChange} />);

    await userEvent.click(
      screen.getByRole('radio', { name: 'Riso print theme' }),
    );

    expect(onChange).toHaveBeenCalledWith('riso');
  });
});
