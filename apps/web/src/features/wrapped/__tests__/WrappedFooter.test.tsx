import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import WrappedFooter from '../components/WrappedFooter';

describe('WrappedFooter', () => {
  it('states the disclaimer and links "me" in a new tab', () => {
    render(<WrappedFooter />);

    expect(
      screen.getByText(/This website is not liable for the user's creations/),
    ).toBeInTheDocument();
    const link = screen.getByRole('link', { name: 'me' });
    expect(link).toHaveAttribute('href', 'https://raadu.github.io');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });
});
