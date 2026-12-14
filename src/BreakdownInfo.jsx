import React from 'react';

function BreakdownInfo({ hero, reasons }) {
  return (
    <div>
      <h2>{hero}</h2>
      {reasons.map(reason => {
        const label = reason.type === 'counter'
          ? `Win rate against ${reason.name}`
          : reason.type === 'pub'
            ? 'Legend–Immortal ranked win rate'
            : 'Pro contest score';
        return (
          <div key={label}>
            {label}: <strong>{(reason.value * 100).toFixed(1)}{reason.type === 'meta' ? ' / 100' : '%'}</strong>
          </div>
        );
      })}
    </div>
  );
}

export default BreakdownInfo;
