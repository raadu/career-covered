import { describe, it, expect, vi } from 'vitest';
import { editorStub } from './editorStub';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import ContactLinks from '../components/ContactLinks';
import { CardEditingContext } from '../context/CardEditingContext';
import type { ContactLink } from '../types';

const link = (label: string, url: string): ContactLink => ({
  label,
  url,
  highlighted: label === 'Website',
});

const editingWrapper =
  (editLinks = vi.fn()) =>
  ({ children }: { children: ReactNode }) => (
    <CardEditingContext.Provider value={editorStub({ editLinks })}>
      {children}
    </CardEditingContext.Provider>
  );

describe('ContactLinks', () => {
  it('shows each link with a QR code made from it', () => {
    const { container } = render(
      <ContactLinks
        links={[
          link('LinkedIn', 'linkedin.com/in/ada'),
          link('Website', 'ada.dev'),
        ]}
      />,
    );

    expect(
      screen.getByRole('img', { name: 'QR code for LinkedIn' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: 'QR code for Website' }),
    ).toBeInTheDocument();
    expect(screen.getByText('ada.dev').closest('.link')).toHaveClass('alt');
    expect(container.querySelector('button')).toBeNull();
  });

  it('leaves an empty link off the card', () => {
    render(
      <ContactLinks
        links={[link('LinkedIn', ''), link('Website', 'ada.dev')]}
      />,
    );

    expect(screen.queryByText('LinkedIn')).toBeNull();
    expect(
      screen.queryByRole('img', { name: 'QR code for LinkedIn' }),
    ).toBeNull();
    expect(screen.getByText('ada.dev')).toBeInTheDocument();
  });

  it('shows nothing when every link is empty', () => {
    const { container } = render(
      <ContactLinks links={[link('LinkedIn', ''), link('Website', '')]} />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('turns every link into a button for the links popup on the open card', async () => {
    const editLinks = vi.fn();
    render(
      <ContactLinks
        links={[link('LinkedIn', 'linkedin.com/in/ada'), link('Website', '')]}
      />,
      { wrapper: editingWrapper(editLinks) },
    );

    await userEvent.click(
      screen.getByRole('button', {
        name: 'Edit links (LinkedIn: linkedin.com/in/ada)',
      }),
    );
    const empty = screen.getByRole('button', {
      name: 'Edit links (Website: empty)',
    });
    await userEvent.click(empty);

    expect(editLinks).toHaveBeenCalledTimes(2);
    expect(empty).toHaveClass('is-empty');
    expect(empty).toHaveTextContent('+ Add Website');
  });
});
