import { useEffect, useRef, useState } from 'react';

// Dialogs open on top of each other (a picker over the open card), so only
// the most recently opened one answers Escape.
const openDialogs: object[] = [];

// Closes on Escape and hands focus back to whatever had it before opening.
export const useDialogDismiss = (onDismiss: () => void) => {
  const onDismissRef = useRef(onDismiss);
  // Captured on first render: by the time effects run, autoFocus inside the
  // dialog has already moved focus away from the opener.
  const [opener] = useState(() => document.activeElement as HTMLElement | null);

  useEffect(() => {
    onDismissRef.current = onDismiss;
  });

  // Mount-only, so a parent re-render can't re-run the focus restore mid-dialog.
  useEffect(() => {
    const token = {};
    openDialogs.push(token);
    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && openDialogs.at(-1) === token) {
        onDismissRef.current();
      }
    };
    document.addEventListener('keydown', dismissOnEscape);

    return () => {
      document.removeEventListener('keydown', dismissOnEscape);
      openDialogs.splice(openDialogs.indexOf(token), 1);
      // Only reclaim focus that was actually lost with the dialog. This skips
      // StrictMode's rehearsal unmount (the dialog, and its focus, are still
      // there) and anything that took focus on purpose as the dialog closed.
      setTimeout(() => {
        if (document.activeElement === document.body) opener?.focus();
      });
    };
  }, [opener]);
};
