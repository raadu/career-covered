import type { StatBody } from '../types';
import { listItemKey, statFieldKey } from '../utils/cardTexts';
import { formatListRank, swatchVar } from '../utils/cardUtils';
import EditableText from './EditableText';
import MonthChart from './MonthChart';

interface StatCardBodyProps {
  body: StatBody;
}

const StatCardBody = ({ body }: StatCardBodyProps) => {
  switch (body.kind) {
    case 'none':
      return null;
    case 'stats':
      return (
        <div className="stats">
          {body.stats.map((stat, index) => (
            <div key={index} className="stat">
              <span className="name">
                <i style={{ background: swatchVar(stat.dot) }} />
                <EditableText
                  text={stat.label}
                  field={statFieldKey(index, 'label')}
                />
              </span>
              <span className="num">
                <EditableText
                  text={stat.value}
                  field={statFieldKey(index, 'value')}
                />
              </span>
            </div>
          ))}
        </div>
      );
    case 'list':
      return (
        <div className="stats list">
          {body.items.map((item, index) => (
            <div key={index} className="stat">
              <span className="name">
                <span className="rank">{formatListRank(index)}</span>
                <EditableText text={item} field={listItemKey(index)} />
              </span>
            </div>
          ))}
        </div>
      );
    case 'chart':
      return (
        <div className="stats chart">
          <MonthChart months={body.months} />
        </div>
      );
  }
};

export default StatCardBody;
