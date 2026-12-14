import { describe, it, expect, vi } from 'vitest';
import { editorStub } from './editorStub';
import { fireEvent, render, screen } from '@testing-library/react';
import EditableText from '../components/EditableText';
import { CardEditingContext } from '../context/CardEditingContext';

const renderEditing = (editText = vi.fn()) => {
  const { container } = render(
    <CardEditingContext.Provider value={editorStub({ editText })}>
      <EditableText text="Avaron" field="hero" />
    </CardEditingContext.Provider>,
  );
  return {
    wrapper: container.querySelector('.editable-text') as HTMLElement,
    editText,
  };
};

describe('EditableText', () => {
  it('shows plain, non-editable text with no caret outside editing', () => {
    const { container } = render(<EditableText text="Avaron" field="hero" />);

    expect(screen.getByText('Avaron')).toBeInTheDocument();
    expect(container.querySelector('.text-caret')).toBeNull();
    expect(container.querySelector('[contenteditable]')).toBeNull();
  });

  it('puts a hidden caret before an editable field while editing', () => {
    const { wrapper } = renderEditing();

    expect(wrapper.firstElementChild).toHaveClass('text-caret');
    expect(wrapper.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(wrapper.lastElementChild).toHaveClass('editable-field');
    expect(wrapper).toHaveTextContent('Avaron');
  });

  it('reports edits under its own field name', () => {
    const { wrapper, editText } = renderEditing();
    const field = wrapper.querySelector('.editable-field') as HTMLElement;

    field.textContent = 'Legora';
    fireEvent.input(field);

    expect(editText).toHaveBeenCalledWith('hero', 'Legora');
  });
});
