import type { CSSProperties } from 'react';
import type { ArtShape, MonthCount, Swatch } from '../types';

// The tallest bar stops short of the chart top, leaving room for its shadow.
const PEAK_BAR_HEIGHT = 85;

export const swatchVar = (swatch: Swatch) => `var(--${swatch})`;

export const padNumber = (value: number) => String(value).padStart(2, '0');

export const formatCardIndex = (position: number, total: number) =>
  `${padNumber(position)} / ${padNumber(total)}`;

// List items rank from 02: the hero is the #1 entry.
export const formatListRank = (itemIndex: number) => padNumber(itemIndex + 2);

export interface ChartBar {
  label: string;
  height: string;
  isPeak: boolean;
}

export const toChartBars = (months: MonthCount[]): ChartBar[] => {
  const peak = Math.max(0, ...months.map((month) => month.count));
  const peakIndex = months.findIndex((month) => month.count === peak);

  return months.map((month, index) => ({
    label: month.label,
    height: `${peak ? ((month.count / peak) * PEAK_BAR_HEIGHT).toFixed(1) : '0.0'}%`,
    isPeak: peak > 0 && index === peakIndex,
  }));
};

export const artShapeStyle = ({
  width,
  height,
  left,
  right,
  top,
  bottom,
  color,
  opacity,
  rotate,
}: ArtShape): CSSProperties => ({
  width,
  height,
  left,
  right,
  top,
  bottom,
  opacity,
  background: color && swatchVar(color),
  transform: rotate === undefined ? undefined : `rotate(${rotate}deg)`,
});

export const cardThemeStyle = (accent: Swatch, shade: Swatch) =>
  ({
    '--accent': swatchVar(accent),
    '--shade': swatchVar(shade),
  }) as CSSProperties;
