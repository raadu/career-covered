import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import WrappedNavItem from '../nav/WrappedNavItem';

const renderItem = (isExpanded: boolean) =>
  render(
    <MemoryRouter>
      <WrappedNavItem isExpanded={isExpanded} tooltipSide="right" />
    </MemoryRouter>,
  );

describe('WrappedNavItem', () => {
  it('links to the wrapped page', () => {
    renderItem(true);

    expect(screen.getByRole('link', { name: 'Wrapped' })).toHaveAttribute(
      'href',
      '/wrapped',
    );
  });

  it('shows its label only when the sidebar is expanded', () => {
    const { container, rerender } = renderItem(true);
    expect(container.querySelector('.wrapped-nav-item span')).toHaveClass(
      'lg:block',
    );

    rerender(
      <MemoryRouter>
        <WrappedNavItem isExpanded={false} tooltipSide="right" />
      </MemoryRouter>,
    );
    expect(container.querySelector('.wrapped-nav-item span')).not.toHaveClass(
      'lg:block',
    );
  });
});
