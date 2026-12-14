import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ExportButtons from '../components/ExportButtons';

describe('ExportButtons', () => {
  it('requests sharing or downloading', async () => {
    const onRequest = vi.fn();
    render(<ExportButtons onRequest={onRequest} />);

    await userEvent.click(screen.getByRole('button', { name: 'Share' }));
    await userEvent.click(screen.getByRole('button', { name: 'Download' }));

    expect(onRequest.mock.calls).toEqual([['share'], ['download']]);
  });
});
