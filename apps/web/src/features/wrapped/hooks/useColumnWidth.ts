import { useEffect, useRef, useState } from 'react';

// Width of one column of a grid, read off its first item. The gallery's
// column count depends on the window, so CSS alone can't size a lone item
// to match a column.
export const useColumnWidth = <T extends HTMLElement>() => {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState<number | null>(null);

  useEffect(() => {
    const grid = ref.current;
    if (!grid) return;

    const measure = () => {
      const first = grid.firstElementChild?.getBoundingClientRect().width;
      setWidth(first ? first : null);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(grid);

    return () => observer.disconnect();
  }, []);

  return { ref, width };
};
