import { describe, it, expect, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useOpenCardEditor } from '../hooks/useOpenCardEditor';
import { AUTHOR_FIELD } from '../utils/cardTexts';

const setup = (openCardId: string | null = 'contact') => {
  const options = {
    openCardId,
    setAuthorName: vi.fn(),
    editDeckText: vi.fn(),
    editCardTexts: vi.fn(),
    pickMonth: vi.fn(),
    photo: { hasPhoto: true, uploadPhoto: vi.fn(), removePhoto: vi.fn() },
  };
  const { result } = renderHook(() => useOpenCardEditor(options));
  return { result, ...options };
};

describe('useOpenCardEditor', () => {
  it('routes the name, deck-wide texts and card texts to their stores', () => {
    const { result, setAuthorName, editDeckText, editCardTexts } = setup();

    act(() => result.current.editor.editText(AUTHOR_FIELD, 'Grace'));
    act(() => result.current.editor.editText('year', '2027'));
    act(() => result.current.editor.editText('tagline', 'Hi'));

    expect(setAuthorName).toHaveBeenCalledWith('Grace');
    expect(editDeckText).toHaveBeenCalledWith('year', '2027');
    expect(editCardTexts).toHaveBeenCalledWith('contact', { tagline: 'Hi' });
  });

  it('ignores an emptied name', () => {
    const { result, setAuthorName } = setup();

    act(() => result.current.editor.editText(AUTHOR_FIELD, '   '));

    expect(setAuthorName).not.toHaveBeenCalled();
  });

  it('opens and closes the popup tools', () => {
    const { result } = setup();
    expect(result.current.tool).toBeNull();

    act(() => result.current.editor.pickMonth());
    expect(result.current.tool).toBe('month');

    act(() => result.current.editor.editLinks());
    expect(result.current.tool).toBe('links');

    act(() => result.current.closeTool());
    expect(result.current.tool).toBeNull();
  });

  it('hands the photo actions to the card', () => {
    const { result, photo } = setup();
    const file = new File([''], 'me.png', { type: 'image/png' });

    result.current.editor.uploadPhoto(file);
    result.current.editor.removePhoto();

    expect(result.current.editor.hasPhoto).toBe(true);
    expect(photo.uploadPhoto).toHaveBeenCalledWith(file);
    expect(photo.removePhoto).toHaveBeenCalledOnce();
  });

  it('saves a picked month as the chart pick and the headline', () => {
    const { result, pickMonth, editCardTexts } = setup('busiest-month');
    act(() => result.current.editor.pickMonth());

    act(() => result.current.chooseMonth(2));

    expect(pickMonth).toHaveBeenCalledWith('busiest-month', 2);
    expect(editCardTexts).toHaveBeenCalledWith('busiest-month', {
      hero: 'March',
    });
    expect(result.current.tool).toBeNull();
  });

  it('saves both links in one edit', () => {
    const { result, editCardTexts } = setup();
    act(() => result.current.editor.editLinks());

    act(() => result.current.saveLinks(['', 'ada.dev']));

    expect(editCardTexts).toHaveBeenCalledOnce();
    expect(editCardTexts).toHaveBeenCalledWith('contact', {
      'links.0.url': '',
      'links.1.url': 'ada.dev',
    });
    expect(result.current.tool).toBeNull();
  });
});
