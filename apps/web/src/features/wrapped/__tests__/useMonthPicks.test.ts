import { describe, it, expect, beforeEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useMonthPicks } from '../hooks/useMonthPicks';
import { PEAK_COUNT } from '../utils/monthPicks';

const STORAGE_KEY = 'cl_wrapped_months';
const CHART_IDS = ['busiest-month'];

const stored = () => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');

describe('useMonthPicks', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('starts with no picks', () => {
    const { result } = renderHook(() => useMonthPicks(CHART_IDS));

    expect(result.current.picks).toEqual({});
  });

  it('saves a pick with the month as the highest bar', () => {
    const { result } = renderHook(() => useMonthPicks(CHART_IDS));

    act(() => result.current.pickMonth('busiest-month', 3));

    const pick = result.current.picks['busiest-month'];
    expect(pick.month).toBe(3);
    expect(pick.counts[3]).toBe(PEAK_COUNT);
    expect(stored()['busiest-month']).toEqual(pick);
  });

  it('keeps the pick, random bars included, across a reload', () => {
    const first = renderHook(() => useMonthPicks(CHART_IDS));
    act(() => first.result.current.pickMonth('busiest-month', 7));
    const saved = first.result.current.picks['busiest-month'];
    first.unmount();

    const { result } = renderHook(() => useMonthPicks(CHART_IDS));

    expect(result.current.picks['busiest-month']).toEqual(saved);
  });

  it('forgets every pick on reset', () => {
    const { result } = renderHook(() => useMonthPicks(CHART_IDS));
    act(() => result.current.pickMonth('busiest-month', 1));

    act(() => result.current.resetPicks());

    expect(result.current.picks).toEqual({});
    expect(stored()).toEqual({});
  });
});
