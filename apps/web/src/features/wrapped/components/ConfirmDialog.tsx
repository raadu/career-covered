import WrappedDialog from './WrappedDialog';

interface ConfirmDialogProps {
  kicker?: string;
  title: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

// The cancel button is the focused, primary choice: it's the safe one.
const ConfirmDialog = ({
  kicker,
  title,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) => (
  <WrappedDialog kicker={kicker} title={title} onDismiss={onCancel}>
    <div className="wrapped-dialog-actions">
      <button type="button" className="wrapped-btn" onClick={onConfirm}>
        {confirmLabel}
      </button>
      <button
        type="button"
        className="wrapped-btn is-primary"
        onClick={onCancel}
        autoFocus
      >
        {cancelLabel}
      </button>
    </div>
  </WrappedDialog>
);

export default ConfirmDialog;
