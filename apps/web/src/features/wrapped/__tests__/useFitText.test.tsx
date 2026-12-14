import { describe, it, expect, afterEach } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { shrinkToFit, useFitText } from '../hooks/useFitText';

// jsdom does no layout: fake an element whose width tracks its font size.
const mountSizedElement = (parentWidth: number, fontSize: number) => {
  const parent = document.createElement('div');
  const element = document.createElement('div');
  parent.appendChild(element);
  document.body.appendChild(parent);
  element.style.fontSize = `${fontSize}px`;

  Object.defineProperty(parent, 'clientWidth', { value: parentWidth });
  Object.defineProperty(element, 'offsetWidth', {
    get: () => parseFloat(element.style.fontSize) * 2,
  });

  return element;
};

afterEach(() => {
  document.body.innerHTML = '';
});

describe('shrinkToFit', () => {
  it('shrinks the font in 4px steps until the element fits', () => {
    const element = mountSizedElement(300, 200);

    shrinkToFit(element);

    expect(element.style.fontSize).toBe('148px');
  });

  it('leaves an element that already fits untouched', () => {
    const element = mountSizedElement(1000, 200);

    shrinkToFit(element);

    expect(element.style.fontSize).toBe('200px');
  });

  it('never shrinks below the minimum size', () => {
    const element = mountSizedElement(10, 200);

    shrinkToFit(element);

    expect(element.style.fontSize).toBe('60px');
  });
});

const Probe = ({ enabled, fitKey }: { enabled: boolean; fitKey: string }) => {
  const ref = useFitText<HTMLDivElement>(enabled, fitKey);
  return (
    <div ref={ref} data-testid="probe" style={{ fontSize: '99px' }}>
      text
    </div>
  );
};

describe('useFitText', () => {
  it('clears a previous fitted size when the key changes', async () => {
    const { getByTestId, rerender } = render(
      <Probe enabled fitKey="story:Avaron" />,
    );
    const element = getByTestId('probe');
    element.style.fontSize = '40px';

    rerender(<Probe enabled fitKey="slide:Avaron" />);

    await waitFor(() => expect(element.style.fontSize).toBe(''));
  });

  it('does nothing when disabled', () => {
    const { getByTestId } = render(<Probe enabled={false} fitKey="a" />);

    expect(getByTestId('probe').style.fontSize).toBe('99px');
  });
});
