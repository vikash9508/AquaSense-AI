import { AlertCircle } from 'lucide-react';

export default function ParameterInputCard({
  feature,
  label,
  unit,
  description,
  min,
  max,
  median,
  value,
  error,
  onChange,
}) {
  const inputId = `input-${feature}`;
  const errorId = `error-${feature}`;
  const isEmpty = value === '' || value === null || value === undefined;
  const parsed = Number(value);
  const sliderValue =
    !isEmpty && Number.isFinite(parsed)
      ? Math.min(max, Math.max(min, parsed))
      : median;
  const step = (max - min) / 500;

  return (
    <div
      className={`aqua-card rounded-2xl p-4 sm:p-5 transition-colors duration-200 ${
        error
          ? 'border-aqua-amber/70 bg-aqua-amber/5'
          : 'hover:border-aqua-teal/35'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={inputId}
          className="font-display text-base font-bold text-aqua-ink"
        >
          {label}
          {unit ? (
            <span className="ml-2 rounded-md border border-aqua-teal/25 bg-aqua-teal/10 px-2 py-0.5 font-sans text-[11px] font-semibold text-aqua-teal-light">
              {unit}
            </span>
          ) : null}
        </label>

        <span className="text-[11px] font-medium text-aqua-muted">
          Observed range: {min} – {max}
          {unit ? ` ${unit}` : ''}
        </span>
      </div>

      <p className="mt-1.5 text-xs leading-relaxed text-aqua-muted">
        {description}
      </p>

      <div className="mt-4 grid items-center gap-3 sm:grid-cols-[1fr_132px]">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={sliderValue}
          aria-label={`${label} slider`}
          aria-valuetext={
            isEmpty ? 'Not set' : `${sliderValue}${unit ? ` ${unit}` : ''}`
          }
          onChange={(e) => {
            const next = Number(e.target.value);
            onChange(feature, next.toFixed(2));
          }}
          className={`aqua-slider w-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aqua-teal ${
            isEmpty ? 'opacity-60' : 'opacity-100'
          }`}
        />

        <input
          id={inputId}
          type="number"
          step="any"
          inputMode="decimal"
          value={value}
          placeholder={`e.g. ${median.toFixed(2)}`}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          onChange={(e) => onChange(feature, e.target.value)}
          className={`w-full rounded-xl border bg-navy-950 px-3 py-2 text-right font-sans text-sm font-medium tabular-nums text-aqua-ink placeholder-aqua-muted/45 transition focus:outline-none focus:ring-2 ${
            error
              ? 'border-aqua-amber focus:border-aqua-amber focus:ring-aqua-amber/30'
              : 'border-slate-400/20 focus:border-aqua-teal focus:ring-aqua-teal/25'
          }`}
        />
      </div>

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-aqua-amber"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}
