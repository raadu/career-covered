import { useId, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useThemeId } from '../context/ThemeContext';
import { useDialogDismiss } from '../hooks/useDialogDismiss';

interface WrappedDialogProps {
  kicker?: string;
  title: string;
  onDismiss: () => void;
  children: ReactNode;
}

// Shell for every wrapped popup. Portaled to <body> like the app's shared
// Modal, so no ancestor stacking context can cover it; styled with the
// wrapped design instead of the app's. Escape or a backdrop click dismisses.
const WrappedDialog = ({
  kicker,
  title,
  onDismiss,
  children,
}: WrappedDialogProps) => {
  const titleId = useId();
  const theme = useThemeId();
  useDialogDismiss(onDismiss);

  return createPortal(
    <div className="wrapped-portal" data-theme={theme}>
      <div className="wrapped-dialog-backdrop" onClick={onDismiss}>
        <div
          className="wrapped-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          onClick={(event) => event.stopPropagation()}
        >
          {kicker && <span className="wrapped-dialog-kicker">{kicker}</span>}
          <h2 id={titleId} className="wrapped-dialog-title">
            {title}
          </h2>
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default WrappedDialog;
