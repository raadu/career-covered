import { useLayoutEffect, useRef } from 'react';
import { FIT_FONT_STEP, MIN_FIT_FONT_SIZE } from '../constants';

export const shrinkToFit = (element: HTMLElement) => {
  const maxWidth = element.parentElement?.clientWidth ?? 0;
  let size = parseFloat(getComputedStyle(element).fontSize);

  while (element.offsetWidth > maxWidth && size > MIN_FIT_FONT_SIZE) {
    size -= FIT_FONT_STEP;
    element.style.fontSize = `${size}px`;
  }
};

// Re-fits whenever `fitKey` changes (new text or a different card format).
// Waits for web fonts, since measuring with a fallback font gives wrong widths.
export const useFitText = <T extends HTMLElement>(
  enabled: boolean,
  fitKey: string,
) => {
  const ref = useRef<T>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!enabled || !element) return;

    let cancelled = false;
    element.style.fontSize = '';
    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    fontsReady.then(() => {
      if (!cancelled) shrinkToFit(element);
    });

    return () => {
      cancelled = true;
    };
  }, [enabled, fitKey]);

  return ref;
};
