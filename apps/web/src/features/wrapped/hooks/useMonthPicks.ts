import { useLocalStorageState } from 'hooks/useLocalStorageState';
import { randomMonthPick, sanitizeMonthPicks } from '../utils/monthPicks';

export const MONTHS_STORAGE_KEY = 'wrapped_months';

// Until a month is picked, a chart shows the sample data as designed.
export const useMonthPicks = (chartCardIds: string[]) => {
  const [storedPicks, setStoredPicks] = useLocalStorageState<unknown>(
    MONTHS_STORAGE_KEY,
    {},
  );
  const picks = sanitizeMonthPicks(storedPicks, chartCardIds);

  const pickMonth = (cardId: string, month: number) =>
    setStoredPicks({ ...picks, [cardId]: randomMonthPick(month) });

  const resetPicks = () => setStoredPicks({});

  return { picks, pickMonth, resetPicks };
};
