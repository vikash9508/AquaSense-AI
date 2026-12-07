import { useState } from 'react';
import { Info } from 'lucide-react';

const SHORT_LABELS = {
  ph: 'pH',
  Hardness: 'Hard.',
  Solids: 'Solids',
  Chloramines: 'Chlor.',
  Sulfate: 'Sulf.',
  Conductivity: 'Cond.',
  Organic_carbon: 'Org C',
  Trihalomethanes: 'THMs',
  Turbidity: 'Turb.',
  Potability: 'Potab.',
};

function getCellStyle(value, isDiagonal) {
  if (isDiagonal) {
    return {
      backgroundColor: '#1E3A5F',
      color: '#F1F5F9',
    };
  }
  const strength = Math.min(1, Math.abs(value) / 0.25);
  const alpha = 0.14 + strength * 0.66;
  if (value >= 0) {
    return {
      backgroundColor: `rgba(20, 184, 166, ${alpha.toFixed(2)})`,
      color: '#F1F5F9',
    };
  }
  return {
    backgroundColor: `rgba(245, 158, 11, ${alpha.toFixed(2)})`,
    color: '#F1F5F9',
  };
}

export default function CorrelationHeatmap({ labels, displayNames, matrix }) {
  const [hoveredCell, setHoveredCell] = useState(null);

  return (
    <section
      aria-labelledby="correlation-heading"
      className="aqua-card rounded-2xl p-5 sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3
            id="correlation-heading"
            className="font-display text-lg font-bold text-aqua-ink"
          >
            10×10 Feature &amp; Target Correlation Matrix
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-aqua-muted">
            Pairwise Pearson correlation across all nine inputs and{' '}
            <code className="text-aqua-ink">Potability</code>. Nearly all pairs
            sit close to zero (range -0.17 to +0.08 off-diagonal).
          </p>
        </div>

        {/* Color legend */}
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-400/15 bg-navy-950/75 px-3 py-2 text-[11px] text-aqua-muted">
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-aqua-amber/80" />
            Negative
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-slate-500/30" />
            Near 0
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-aqua-teal/80" />
            Positive
          </span>
        </div>
      </div>

      {/* Live readout bar */}
      <div className="mt-4 flex min-h-[2rem] items-center rounded-xl border border-slate-400/15 bg-navy-950/70 px-3.5 py-1.5 text-xs text-aqua-muted">
        {hoveredCell ? (
          <span>
            <strong className="text-aqua-ink">{hoveredCell.rowLabel}</strong> vs{' '}
            <strong className="text-aqua-ink">{hoveredCell.colLabel}</strong>:{' '}
            <span className="font-semibold tabular-nums text-aqua-teal-light">
              r = {hoveredCell.value.toFixed(2)}
            </span>
          </span>
        ) : (
          <span>
            Hover or focus any cell to inspect exact pairwise correlation.
          </span>
        )}
      </div>

      {/* Scrollable grid wrapper for narrow mobile screens */}
      <div className="mt-4 overflow-x-auto pb-2">
        <div
          className="grid min-w-[580px] gap-1 text-[11px]"
          style={{ gridTemplateColumns: '108px repeat(10, minmax(38px, 1fr))' }}
          role="grid"
          aria-label="Correlation matrix heatmap"
        >
          {/* Header row */}
          <div />
          {labels.map((raw, idx) => (
            <div
              key={`col-${raw}`}
              title={displayNames[idx]}
              className="truncate px-0.5 py-1 text-center font-semibold text-aqua-muted"
            >
              {SHORT_LABELS[raw] || raw}
            </div>
          ))}

          {/* Matrix rows */}
          {matrix.map((row, rIdx) => (
            <div key={`row-group-${labels[rIdx]}`} className="contents">
              <div
                title={displayNames[rIdx]}
                className="flex items-center truncate pr-2 text-right font-semibold text-aqua-muted"
              >
                {displayNames[rIdx]}
              </div>
              {row.map((val, cIdx) => {
                const isDiagonal = rIdx === cIdx;
                const cellStyle = getCellStyle(val, isDiagonal);
                const labelText = `${displayNames[rIdx]} vs ${displayNames[cIdx]}: ${val.toFixed(2)}`;
                return (
                  <button
                    key={`${rIdx}-${cIdx}`}
                    type="button"
                    title={labelText}
                    aria-label={labelText}
                    onMouseEnter={() =>
                      setHoveredCell({
                        rowLabel: displayNames[rIdx],
                        colLabel: displayNames[cIdx],
                        value: val,
                      })
                    }
                    onFocus={() =>
                      setHoveredCell({
                        rowLabel: displayNames[rIdx],
                        colLabel: displayNames[cIdx],
                        value: val,
                      })
                    }
                    style={cellStyle}
                    className="flex h-9 items-center justify-center rounded-md border border-transparent text-[10px] font-semibold tabular-nums transition hover:border-aqua-ink/60 focus-visible:border-aqua-teal focus-visible:outline-none"
                  >
                    {val.toFixed(2)}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <p className="mt-3 flex items-start gap-2 text-xs text-aqua-muted">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-aqua-cyan" />
        <span>
          Correlation measures linear association only and does not establish
          causation or determine drinking-water safety.
        </span>
      </p>
    </section>
  );
}
