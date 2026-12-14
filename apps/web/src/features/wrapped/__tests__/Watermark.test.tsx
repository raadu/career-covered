import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Watermark from '../components/Watermark';

describe('Watermark', () => {
  it('shows the link on a decorative wavy badge', () => {
    const { container } = render(<Watermark />);

    expect(
      screen.getByText('Make your own: www.careercovered.com/wrapped'),
    ).toBeInTheDocument();
    expect(container.querySelector('svg')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    expect(container.querySelector('path')?.getAttribute('d')).toMatch(/Z$/);
  });
});
