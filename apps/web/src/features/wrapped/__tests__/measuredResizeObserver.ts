import { afterEach, beforeEach } from 'vitest';

type ResizeCallback = (entries: { contentRect: { width: number } }[]) => void;

// Scaled cards stay hidden until measured, and jsdom never measures. Call in
// a test file to report a width as soon as anything is observed.
export const stubMeasuredResizeObserver = (width = 540) => {
  const original = globalThis.ResizeObserver;

  beforeEach(() => {
    globalThis.ResizeObserver = class {
      callback: ResizeCallback;
      constructor(callback: ResizeCallback) {
        this.callback = callback;
      }
      observe() {
        this.callback([{ contentRect: { width } }]);
      }
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
  });

  afterEach(() => {
    globalThis.ResizeObserver = original;
  });
};
