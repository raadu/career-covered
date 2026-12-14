import { useEffect, useRef, useState } from 'react';

// Scale factor that makes a fixed-size canvas of `baseWidth` fill its container.
export const useScaleToFit = <T extends HTMLElement>(baseWidth: number) => {
  const ref = useRef<T>(null);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new ResizeObserver(([entry]) => {
      setScale(entry.contentRect.width / baseWidth);
    });
    observer.observe(element);

    return () => observer.disconnect();
  }, [baseWidth]);

  return { ref, scale };
};
