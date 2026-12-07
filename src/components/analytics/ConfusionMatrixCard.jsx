import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import modelMetrics from '../../data/modelMetrics.json';
import datasetStats from '../../data/datasetStats.json';

const MODEL_ORDER = ['Random Forest', 'Decision Tree', 'Logistic Regression'];

/**
 * Validate 2x2 scikit-learn confusion matrix structure (rows: actual [0, 1], cols: predicted [0, 1])
 * and verify derived accuracy matches the stored model metric before assigning TN/FP/FN/TP labels.
 */
function parseValidatedConfusionMatrix(metrics, expectedTotal) {
  const cm = metrics?.cm;
  if (
    !Array.isArray(cm) ||
    cm.length !== 2 ||
    !Array.isArray(cm[0]) ||
    !Array.isArray(cm[1]) ||
    cm[0].length !== 2 ||
    cm[1].length !== 2
  ) {
    return null;
  }

  const [[tn, fp], [fn, tp]] = cm;
  const total = tn + fp + fn + tp;
  if (total !== expectedTotal) {
    return null;
  }

  const derivedAccuracy = (tp + tn) / total;
  if (Math.abs(derivedAccuracy - metrics.acc) > 1e-6) {
    return null;
  }

  return { tn, fp, fn, tp, total };
}

export default function ConfusionMatrixCard() {
  const [selectedModel, setSelectedModel] = useState('Random Forest');
  const metrics = modelMetrics.metrics[selectedModel];
  const parsed = parseValidatedConfusionMatrix(
    metrics,
    datasetStats.testSamples
  );

  return (
    <section
      aria-labelledby="cm-heading"
      className="aqua-card rounded-2xl p-5 sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3
            id="cm-heading"
            className="font-display text-lg font-bold text-aqua-ink"
          >
            Confusion Matrix (2×2 Test Split)
          </h3>
          <p className="mt-1 text-xs text-aqua-muted">
            Select a classifier to inspect true/false positives and negatives
            across {datasetStats.testSamples} held-out samples.
          </p>
        </div>

        <div
          role="group"
          aria-label="Select model for confusion matrix"
          className="flex flex-wrap gap-2"
        >
          {MODEL_ORDER.map((name) => {
            const isSelected = name === selectedModel;
            return (
              <button
                key={name}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedModel(name)}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua-teal ${
                  isSelected
                    ? 'border-aqua-teal bg-aqua-teal text-navy-950 shadow-sm'
                    : 'border-slate-400/20 bg-navy-950/75 text-aqua-ink hover:border-aqua-teal/50 hover:text-aqua-teal-light'
                }`}
              >
                {name}
              </button>
            );
          })}
        </div>
      </div>

      {!parsed ? (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2 rounded-xl border border-aqua-amber/40 bg-aqua-amber/10 p-4 text-xs text-aqua-amber"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>
            Confusion matrix data failed structural integrity validation.
          </span>
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <div className="mx-auto grid min-w-[300px] max-w-lg grid-cols-[auto_1fr_1fr] items-center gap-2.5 text-center text-xs">
            <div />
            <div className="rounded-lg border border-slate-400/15 bg-navy-950/75 px-2 py-1.5 font-semibold text-aqua-muted">
              Predicted: Non-potable (0)
            </div>
            <div className="rounded-lg border border-slate-400/15 bg-navy-950/75 px-2 py-1.5 font-semibold text-aqua-muted">
              Predicted: Potable (1)
            </div>

            <div className="rounded-lg border border-slate-400/15 bg-navy-950/75 px-2.5 py-3 text-right font-semibold text-aqua-muted">
              Actual:
              <br />
              Non-potable (0)
            </div>
            <div className="rounded-2xl border border-aqua-teal/35 bg-aqua-teal/15 p-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-aqua-teal-light">
                TN · True Negative
              </span>
              <p className="mt-1 font-display text-3xl font-extrabold tabular-nums text-aqua-ink">
                {parsed.tn}
              </p>
              <span className="text-[11px] text-aqua-muted">
                {((parsed.tn / parsed.total) * 100).toFixed(1)}% of test set
              </span>
            </div>
            <div className="rounded-2xl border border-aqua-amber/35 bg-aqua-amber/10 p-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-aqua-amber">
                FP · False Positive
              </span>
              <p className="mt-1 font-display text-3xl font-extrabold tabular-nums text-aqua-ink">
                {parsed.fp}
              </p>
              <span className="text-[11px] text-aqua-muted">
                {((parsed.fp / parsed.total) * 100).toFixed(1)}% of test set
              </span>
            </div>

            <div className="rounded-lg border border-slate-400/15 bg-navy-950/75 px-2.5 py-3 text-right font-semibold text-aqua-muted">
              Actual:
              <br />
              Potable (1)
            </div>
            <div className="rounded-2xl border border-aqua-amber/35 bg-aqua-amber/10 p-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-aqua-amber">
                FN · False Negative
              </span>
              <p className="mt-1 font-display text-3xl font-extrabold tabular-nums text-aqua-ink">
                {parsed.fn}
              </p>
              <span className="text-[11px] text-aqua-muted">
                {((parsed.fn / parsed.total) * 100).toFixed(1)}% of test set
              </span>
            </div>
            <div className="rounded-2xl border border-aqua-teal/35 bg-aqua-teal/15 p-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-aqua-teal-light">
                TP · True Positive
              </span>
              <p className="mt-1 font-display text-3xl font-extrabold tabular-nums text-aqua-ink">
                {parsed.tp}
              </p>
              <span className="text-[11px] text-aqua-muted">
                {((parsed.tp / parsed.total) * 100).toFixed(1)}% of test set
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
