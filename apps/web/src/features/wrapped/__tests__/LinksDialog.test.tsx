import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LinksDialog from '../components/LinksDialog';
import type { ContactLink } from '../types';

const links: ContactLink[] = [
  { label: 'LinkedIn', url: 'linkedin.com/in/ada', highlighted: false },
  { label: 'Website', url: '', highlighted: true },
];

const renderDialog = () => {
  const onSave = vi.fn();
  const onDismiss = vi.fn();
  render(<LinksDialog links={links} onSave={onSave} onDismiss={onDismiss} />);
  return { onSave, onDismiss };
};

const linkedIn = () => screen.getByLabelText('LinkedIn');
const website = () => screen.getByLabelText('Website');

describe('LinksDialog', () => {
  it('shows a field per link, filled with the current links', () => {
    renderDialog();

    expect(
      screen.getByRole('dialog', { name: 'Your links' }),
    ).toBeInTheDocument();
    expect(linkedIn()).toHaveValue('linkedin.com/in/ada');
    expect(linkedIn()).toHaveFocus();
    expect(website()).toHaveValue('');
  });

  it('tells under each field that an empty link is not shown', () => {
    renderDialog();

    expect(
      screen.getAllByText('Leave it empty and it will not show'),
    ).toHaveLength(2);
    expect(linkedIn()).toHaveAccessibleDescription(
      'Leave it empty and it will not show',
    );
    expect(website()).toHaveAccessibleDescription(
      'Leave it empty and it will not show',
    );
  });

  it('saves both links, trimmed, with either left empty', async () => {
    const { onSave } = renderDialog();

    await userEvent.clear(linkedIn());
    await userEvent.type(website(), '  ada.dev ');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(onSave).toHaveBeenCalledWith(['', 'ada.dev']);
  });

  it('saves on Enter too', async () => {
    const { onSave } = renderDialog();

    await userEvent.type(website(), 'ada.dev{Enter}');

    expect(onSave).toHaveBeenCalledWith(['linkedin.com/in/ada', 'ada.dev']);
  });

  it('cancels without saving', async () => {
    const { onSave, onDismiss } = renderDialog();

    await userEvent.type(website(), 'ada.dev');
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onDismiss).toHaveBeenCalledOnce();
    expect(onSave).not.toHaveBeenCalled();
  });
});
