import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { useColumnWidth } from '../hooks/useColumnWidth';

const Grid = () => {
  const { ref, width } = useColumnWidth<HTMLDivElement>();
  return (
    <>
      <div ref={ref}>
        <span>item</span>
      </div>
      <output>{width ?? 'none'}</output>
    </>
  );
};

describe('useColumnWidth', () => {
  const original = globalThis.ResizeObserver;
  afterEach(() => {
    globalThis.ResizeObserver = original;
    vi.restoreAllMocks();
  });

  it("reads the grid's first item width when the grid resizes", () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 312,
    } as DOMRect);
    globalThis.ResizeObserver = class {
      callback: () => void;
      constructor(callback: () => void) {
        this.callback = callback;
      }
      observe() {
        this.callback();
      }
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;

    render(<Grid />);

    expect(screen.getByRole('status')).toHaveTextContent('312');
  });
});
