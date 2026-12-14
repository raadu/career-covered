import { describe, it, expect, afterEach, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { useScaleToFit } from '../hooks/useScaleToFit';

type ResizeCallback = (entries: { contentRect: { width: number } }[]) => void;

const OriginalResizeObserver = globalThis.ResizeObserver;

const installResizeObserver = () => {
  const observer = {
    callback: undefined as ResizeCallback | undefined,
    disconnect: vi.fn(),
  };
  globalThis.ResizeObserver = class {
    constructor(callback: ResizeCallback) {
      observer.callback = callback;
    }
    observe() {}
    unobserve() {}
    disconnect = observer.disconnect;
  } as unknown as typeof ResizeObserver;
  return observer;
};

afterEach(() => {
  globalThis.ResizeObserver = OriginalResizeObserver;
});

const Probe = () => {
  const { ref, scale } = useScaleToFit<HTMLDivElement>(1080);
  return <div ref={ref}>{scale}</div>;
};

describe('useScaleToFit', () => {
  it('starts at 0 until the container is measured', () => {
    installResizeObserver();
    render(<Probe />);

    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('scales the base width to the measured container width', () => {
    const observer = installResizeObserver();
    render(<Probe />);

    act(() => observer.callback?.([{ contentRect: { width: 540 } }]));

    expect(screen.getByText('0.5')).toBeInTheDocument();
  });

  it('disconnects on unmount', () => {
    const observer = installResizeObserver();
    const { unmount } = render(<Probe />);

    unmount();

    expect(observer.disconnect).toHaveBeenCalled();
  });
});
