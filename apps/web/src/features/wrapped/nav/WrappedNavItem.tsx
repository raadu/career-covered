import { Link } from 'react-router-dom';
import { clsx } from 'clsx';
import { FaGift } from 'react-icons/fa';
import Tooltip from 'components/common/Tooltip';
import type { TooltipSide } from 'components/common/tooltipPosition';
import { WRAPPED_PATH } from '../wrappedPath';
import './wrappedNav.css';

interface WrappedNavItemProps {
  isExpanded: boolean;
  tooltipSide: TooltipSide;
}

// The seasonal entry in the app sidebar: styled like every other item
// (see layout/Sidebar/Navigation/NavItem), plus a glow and a sweeping shine.
const WrappedNavItem = ({ isExpanded, tooltipSide }: WrappedNavItemProps) => (
  <Tooltip label="Wrapped" side={tooltipSide} className="md:w-full">
    <Link
      to={WRAPPED_PATH}
      aria-label="Wrapped"
      className={clsx(
        'wrapped-nav-item group flex items-center transition-all duration-300 relative min-h-10 min-w-10 whitespace-nowrap w-full px-2 py-1.5',
        'text-neutral-400 dark:text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-700 dark:hover:text-neutral-200',
        isExpanded ? 'justify-center lg:justify-start gap-2' : 'justify-center',
      )}
    >
      <FaGift
        aria-hidden
        className="shrink-0 w-4 h-4 transition-transform duration-300 group-hover:scale-105"
      />
      <span
        className={clsx(
          'font-semibold tracking-tight truncate flex-1 hidden text-xs opacity-80',
          isExpanded && 'lg:block',
        )}
      >
        Wrapped
      </span>
    </Link>
  </Tooltip>
);

export default WrappedNavItem;
