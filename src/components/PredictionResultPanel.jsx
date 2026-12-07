import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  FlaskConical,
  GitCompareArrows,
  Info,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import ProbabilityGauge from './ProbabilityGauge';

export default function PredictionResultPanel({
  result,
  staleNotice,
  validationErrors,
  rfAccuracy,
  lrAccuracy,
  testSamples,
}) {
  const shouldReduceMotion = useReducedMotion();
  const errorCount = Object.keys(validationErrors).length;

  const rfAccPercent = (rfAccuracy * 100).toFixed(1);
  const lrAccPercent = (lrAccuracy * 100).toFixed(1);

  if (errorCount > 0) {
    return (
      <div
        role="alert"
        className="aqua-card rounded-3xl border-aqua-amber/50 bg-aqua-amber/5 p-6"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-aqua-amber/30 bg-aqua-amber/15 text-aqua-amber">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-aqua-ink">
              Incomplete or Invalid Readings
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
              {errorCount === 1
                ? '1 parameter requires attention before running inference.'
                : `${errorCount} parameters require attention before running inference.`}{' '}
              Empty fields are never replaced with zero—please enter finite
              values within the observed dataset ranges or select a sample
              preset.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!result && staleNotice) {
    return (
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.25 }}
        className="aqua-card rounded-3xl border-aqua-cyan/35 p-7 text-center"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-aqua-cyan/30 bg-aqua-cyan/10 text-aqua-cyan">
          <RefreshCw className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-display text-xl font-bold text-aqua-ink">
          Inputs Updated — Re-analysis Required
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-aqua-muted">
          Previous prediction results were cleared because your input readings
          changed. Click{' '}
          <span className="font-semibold text-aqua-ink">
            Analyze Water Quality
          </span>{' '}
          to compute updated Random Forest and Logistic Regression probabilities.
        </p>
      </motion.div>
    );
  }

  if (!result) {
    return (
      <div className="aqua-card rounded-3xl p-7 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-aqua-teal/30 bg-aqua-teal/10 text-aqua-teal">
          <FlaskConical className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-display text-xl font-bold text-aqua-ink">
          Ready for Screening Analysis
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-aqua-muted">
          Enter all nine physicochemical water readings or load a dataset
          sample preset on the left, then click{' '}
          <span className="font-semibold text-aqua-ink">
            Analyze Water Quality
          </span>
          .
        </p>

        <div className="mt-6 rounded-2xl border border-slate-400/15 bg-navy-950/75 p-4 text-left text-xs text-aqua-muted">
          <p className="font-semibold text-aqua-ink">
            Client-side inference summary:
          </p>
          <ul className="mt-2.5 space-y-1.5 leading-relaxed">
            <li>
              • <span className="text-aqua-teal-light">Random Forest</span>{' '}
              (primary, {rfAccPercent}% reported test accuracy) traverses 100
              exported trees on raw inputs.
            </li>
            <li>
              • <span className="text-aqua-cyan">Logistic Regression</span> (
              {lrAccPercent}% reported test accuracy) standardizes inputs for a
              linear comparison probability.
            </li>
            <li>
              • Classification threshold:{' '}
              <span className="font-semibold text-aqua-ink">0.50</span>{' '}
              potable-class probability.
            </li>
          </ul>
        </div>
      </div>
    );
  }

  const { randomForest, logisticRegression, modelsAgree, threshold } = result;
  const rfPct = (randomForest.probability * 100).toFixed(1);
  const lrPct = (logisticRegression.probability * 100).toFixed(1);

  return (
    <motion.div
      key={`${randomForest.probability.toFixed(6)}-${logisticRegression.probability.toFixed(6)}`}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.3 }}
      className="aqua-card space-y-4 rounded-3xl p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-aqua-muted">
          Primary Model · Random Forest
        </span>
        <span
          className={`rounded-full border px-3 py-1 text-xs font-semibold ${
            randomForest.isPotable
              ? 'border-aqua-teal/35 bg-aqua-teal/15 text-aqua-teal-light'
              : 'border-aqua-amber/35 bg-aqua-amber/15 text-aqua-amber'
          }`}
        >
          Threshold ≥ {threshold.toFixed(2)}
        </span>
      </div>

      <div className="rounded-2xl border border-slate-400/15 bg-navy-950/75 p-5 text-center">
        <ProbabilityGauge
          probability={randomForest.probability}
          isPotable={randomForest.isPotable}
        />

        <h2
          className={`mt-3 font-display text-2xl font-extrabold ${
            randomForest.isPotable ? 'text-aqua-teal-light' : 'text-aqua-amber'
          }`}
        >
          {randomForest.label}
        </h2>

        <p className="mt-1.5 text-xs text-aqua-muted">
          Random Forest potable-class probability:{' '}
          <span className="font-semibold tabular-nums text-aqua-ink">
            {rfPct}%
          </span>{' '}
          ({randomForest.probability.toFixed(4)})
        </p>

        <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-slate-400/15 bg-navy-850 px-3.5 py-1.5 text-xs text-slate-300">
          <span>Reported RF Test Accuracy:</span>
          <strong className="font-semibold tabular-nums text-aqua-teal-light">
            {rfAccPercent}%
          </strong>
          <span className="text-aqua-muted">({testSamples} test rows)</span>
        </div>
      </div>

      {/* Logistic Regression Comparison */}
      <div className="rounded-2xl border border-slate-400/15 bg-navy-800/45 p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-sm font-bold text-aqua-ink">
            Secondary Comparison · Logistic Regression
          </h3>
          <span className="text-xs text-aqua-muted">
            Test Acc: {lrAccPercent}%
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span
            className={`text-sm font-semibold ${
              logisticRegression.isPotable
                ? 'text-aqua-cyan'
                : 'text-aqua-amber'
            }`}
          >
            {logisticRegression.label}
          </span>
          <span className="text-sm font-semibold tabular-nums text-aqua-ink">
            {lrPct}%{' '}
            <span className="text-xs font-normal text-aqua-muted">
              ({logisticRegression.probability.toFixed(4)})
            </span>
          </span>
        </div>

        <div
          className={`mt-3 flex items-start gap-2 rounded-xl border p-2.5 text-xs leading-relaxed ${
            modelsAgree
              ? 'border-aqua-teal/25 bg-aqua-teal/10 text-aqua-teal-light'
              : 'border-aqua-amber/30 bg-aqua-amber/10 text-amber-200'
          }`}
        >
          {modelsAgree ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <GitCompareArrows className="mt-0.5 h-4 w-4 shrink-0 text-aqua-amber" />
          )}
          <span>
            {modelsAgree
              ? `Models Agree: Both Random Forest and Logistic Regression output ${randomForest.label.toLowerCase()} at the 0.50 threshold.`
              : `Models Disagree: Random Forest predicts ${randomForest.label.replace('Predicted ', '')} (${rfPct}%), whereas Logistic Regression predicts ${logisticRegression.label.replace('Predicted ', '')} (${lrPct}%).`}
          </span>
        </div>
      </div>

      {/* Decision Tree availability note */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-slate-400/15 bg-navy-950/65 p-3.5 text-xs leading-relaxed text-aqua-muted">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-aqua-cyan" />
        <p>
          Decision Tree evaluation metrics are preserved for Model Performance
          analytics; its tree weights are not exported for interactive browser
          prediction.
        </p>
      </div>

      {/* Educational screening disclaimer */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-aqua-amber/30 bg-aqua-amber/10 p-3.5 text-xs leading-relaxed text-slate-300">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-aqua-amber" />
        <p>
          <span className="font-semibold text-aqua-amber">
            Educational Screening Notice:
          </span>{' '}
          Model probabilities are statistical screening estimates from historical
          measurements—not a guaranteed safety score or substitute for certified
          laboratory water testing.
        </p>
      </div>
    </motion.div>
  );
}
