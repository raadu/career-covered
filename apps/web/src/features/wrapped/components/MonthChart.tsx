import clsx from 'clsx';
import type { MonthCount } from '../types';
import { toChartBars } from '../utils/cardUtils';

interface MonthChartProps {
  months: MonthCount[];
}

const MonthChart = ({ months }: MonthChartProps) => (
  <div className="bars">
    {toChartBars(months).map((bar, index) => (
      <div key={index} className={clsx('b', bar.isPeak && 'on')}>
        <span style={{ height: bar.height }} />
        <em>{bar.label}</em>
      </div>
    ))}
  </div>
);

export default MonthChart;
