import { useEffect, useRef } from 'react';
import clsx from 'clsx';
import { MONTH_NAMES } from '../constants';
import WrappedDialog from './WrappedDialog';

interface MonthPickerDialogProps {
  selected: number;
  onPick: (month: number) => void;
  onDismiss: () => void;
}

// A scrolling wheel of months, opened on the current pick.
const MonthPickerDialog = ({
  selected,
  onPick,
  onDismiss,
}: MonthPickerDialogProps) => {
  const selectedRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    selectedRef.current?.scrollIntoView?.({ block: 'center' });
    selectedRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <WrappedDialog
      kicker="Busiest month"
      title="Pick your month"
      onDismiss={onDismiss}
    >
      <div className="month-wheel">
        {MONTH_NAMES.map((name, month) => (
          <button
            key={name}
            ref={month === selected ? selectedRef : undefined}
            type="button"
            className={clsx(
              'month-option',
              month === selected && 'is-selected',
            )}
            aria-pressed={month === selected}
            onClick={() => onPick(month)}
          >
            {name}
          </button>
        ))}
      </div>
    </WrappedDialog>
  );
};

export default MonthPickerDialog;
