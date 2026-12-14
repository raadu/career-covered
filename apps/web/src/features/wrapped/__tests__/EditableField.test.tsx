import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
import EditableField from '../components/EditableField';

const renderField = ({ text = 'Avaron', multiline = false } = {}) => {
  const onChange = vi.fn();
  const view = render(
    <EditableField text={text} multiline={multiline} onChange={onChange} />,
  );
  const field = view.container.querySelector('.editable-field') as HTMLElement;
  const rerenderWith = (next: string) =>
    view.rerender(
      <EditableField text={next} multiline={multiline} onChange={onChange} />,
    );
  return { field, onChange, rerenderWith };
};

const type = (field: HTMLElement, value: string) => {
  field.textContent = value;
  fireEvent.input(field);
};

describe('EditableField', () => {
  it('shows its text in a plain-text editable element', () => {
    const { field } = renderField();

    expect(field).toHaveTextContent('Avaron');
    expect(field).toHaveAttribute('contenteditable', 'plaintext-only');
  });

  it('reports what was typed', () => {
    const { field, onChange } = renderField();

    type(field, 'Legora');

    expect(onChange).toHaveBeenCalledWith('Legora');
  });

  it('flattens line breaks in a single-line field', () => {
    const { field, onChange } = renderField();

    type(field, 'Veo\nTechnologies');

    expect(onChange).toHaveBeenCalledWith('Veo Technologies');
  });

  it('keeps line breaks in a multiline field', () => {
    const { field, onChange } = renderField({ multiline: true });

    type(field, 'Veo\nTechnologies');

    expect(onChange).toHaveBeenCalledWith('Veo\nTechnologies');
  });

  it('drops the break a browser pads onto a new last line', () => {
    const { field, onChange } = renderField({ multiline: true });

    type(field, 'Veo\nTechnologies\n');

    expect(onChange).toHaveBeenCalledWith('Veo\nTechnologies');
  });

  it('finishes a single-line edit on Enter', () => {
    const { field } = renderField();
    field.focus();

    const allowed = fireEvent.keyDown(field, { key: 'Enter' });

    expect(allowed).toBe(false);
    expect(field).not.toHaveFocus();
  });

  it('lets Enter add a line in a multiline field', () => {
    const { field } = renderField({ multiline: true });
    field.focus();

    expect(fireEvent.keyDown(field, { key: 'Enter' })).toBe(true);
    expect(field).toHaveFocus();
  });

  it('follows new text while it is not being edited', () => {
    const { field, rerenderWith } = renderField();

    rerenderWith('Cisco');

    expect(field).toHaveTextContent('Cisco');
  });

  it('leaves the typed text alone while focused, then shows the stored text on blur', () => {
    const { field, rerenderWith } = renderField();
    field.focus();
    type(field, 'Ada ');

    rerenderWith('Ada');
    expect(field.textContent).toBe('Ada ');

    fireEvent.blur(field);
    expect(field.textContent).toBe('Ada');
  });
});
