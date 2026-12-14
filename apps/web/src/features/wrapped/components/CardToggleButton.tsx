import { FaPlay, FaTimes } from 'react-icons/fa';
import clsx from 'clsx';

interface CardToggleButtonProps {
  cardLabel: string;
  isDisabled: boolean;
  onClick: () => void;
}

// A cross removes (disables) a card; once disabled, a play button restores it.
const CardToggleButton = ({
  cardLabel,
  isDisabled,
  onClick,
}: CardToggleButtonProps) => (
  <button
    type="button"
    className={clsx('card-toggle', isDisabled && 'is-restore')}
    aria-label={`${isDisabled ? 'Restore' : 'Remove'} ${cardLabel} card`}
    onClick={onClick}
  >
    {isDisabled ? <FaPlay size={13} /> : <FaTimes size={16} />}
  </button>
);

export default CardToggleButton;
