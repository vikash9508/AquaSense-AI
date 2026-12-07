import { useMemo, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { BookOpen, Info, ShieldAlert } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import datasetStats from '../../data/datasetStats.json';
import modelMetrics from '../../data/modelMetrics.json';
import ChartTooltip from './ChartTooltip';
import ConfusionMatrixCard from './ConfusionMatrixCard';

const MODEL_NAMES = ['Random Forest', 'Decision Tree', 'Logistic Regression'];

const METRIC_KEYS = [
  { key: 'acc', label: 'Accuracy' },
  { key: 'prec', label: 'Precision' },
  { key: 'rec', label: 'Recall' },
  { key: 'f1', label: 'F1-score' },
];

export default function ModelPerformanceTab() {
  const shouldReduceMotion = useReducedMotion();
  const [importanceModel, setImportanceModel] = useState('randomForest');

  const comparisonChartData = useMemo(
    () =>
      METRIC_KEYS.map(({ key, label }) => ({
        metric: label,
        'Random Forest': Number(
          (modelMetrics.metrics['Random Forest'][key] * 100).toFixed(1)
        ),
        'Decision Tree': Number(
          (modelMetrics.metrics['Decision Tree'][key] * 100).toFixed(1)
        ),
        'Logistic Regression': Number(
          (modelMetrics.metrics['Logistic Regression'][key] * 100).toFixed(1)
        ),
      })),
    []
  );

  const bestByMetric = useMemo(() => {
    const best = {};
    for (const { key } of METRIC_KEYS) {
      best[key] = Math.max(
        ...MODEL_NAMES.map((name) => modelMetrics.metrics[name][key])
      );
    }
    return best;
  }, []);

  const featureImportanceData = useMemo(() => {
    const rawMap = modelMetrics.featureImportance[importanceModel];
    return datasetStats.features
      .map((feature, idx) => ({
        feature,
        label: datasetStats.featureLabels[idx],
        importancePct: Number((rawMap[feature] * 100).toFixed(2)),
      }))
      .sort((a, b) => b.importancePct - a.importancePct);
  }, [importanceModel]);

  return (
    <div className="space-y-6">
      {/* Model Comparison Bar Chart + Compact Table */}
      <section
        aria-labelledby="model-comparison-heading"
        className="aqua-card rounded-2xl p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3
              id="model-comparison-heading"
              className="font-display text-lg font-bold text-aqua-ink"
            >
              Model Performance Comparison
            </h3>
            <p className="mt-1 text-xs text-aqua-muted">
              Evaluated on the same {datasetStats.testSamples} held-out test
              samples.{' '}
              <strong className="text-aqua-teal-light">Random Forest</strong> is
              used as the primary browser prediction model.
            </p>
          </div>

          <span className="rounded-full border border-aqua-teal/35 bg-aqua-teal/15 px-3 py-1 text-xs font-semibold text-aqua-teal-light">
            Primary Model: Random Forest (64.8% Accuracy)
          </span>
        </div>

        <div className="mt-5 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={comparisonChartData}
              margin={{ top: 8, right: 16, left: -8, bottom: 4 }}
            >
              <CartesianGrid
                stroke="rgba(148, 163, 184, 0.12)"
                vertical={false}
              />
              <XAxis
                dataKey="metric"
                tick={{ fill: '#F1F5F9', fontSize: 12 }}
                axisLine={{ stroke: 'rgba(148, 163, 184, 0.2)' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                unit="%"
                tick={{ fill: '#94A3B8', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: 'rgba(56, 189, 248, 0.06)' }}
                content={
                  <ChartTooltip valueFormatter={(val) => `${val}%`} />
                }
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar
                dataKey="Random Forest"
                fill="#14B8A6"
                radius={[4, 4, 0, 0]}
                isAnimationActive={!shouldReduceMotion}
              />
              <Bar
                dataKey="Decision Tree"
                fill="#38BDF8"
                radius={[4, 4, 0, 0]}
                isAnimationActive={!shouldReduceMotion}
              />
              <Bar
                dataKey="Logistic Regression"
                fill="#F59E0B"
                radius={[4, 4, 0, 0]}
                isAnimationActive={!shouldReduceMotion}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Compact Comparison Table */}
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-400/20 text-aqua-muted">
                <th className="py-2.5 pr-4 font-semibold">Classifier</th>
                <th className="py-2.5 px-3 font-semibold">Role</th>
                {METRIC_KEYS.map(({ key, label }) => (
                  <th key={key} className="py-2.5 px-3 text-right font-semibold">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-400/10">
              {MODEL_NAMES.map((name) => {
                const m = modelMetrics.metrics[name];
                const role =
                  name === 'Random Forest'
                    ? 'Primary (Browser)'
                    : name === 'Logistic Regression'
                      ? 'Comparison (Browser)'
                      : 'Benchmark Only';
                return (
                  <tr key={name} className="hover:bg-navy-800/40">
                    <td className="py-3 pr-4 font-semibold text-aqua-ink">
                      {name}
                    </td>
                    <td className="py-3 px-3 text-aqua-muted">{role}</td>
                    {METRIC_KEYS.map(({ key }) => {
                      const isBest = m[key] === bestByMetric[key];
                      return (
                        <td
                          key={key}
                          className={`py-3 px-3 text-right tabular-nums ${
                            isBest
                              ? 'font-bold text-aqua-teal-light'
                              : 'text-slate-300'
                          }`}
                        >
                          {(m[key] * 100).toFixed(1)}%
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Confusion Matrix + Feature Importance */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ConfusionMatrixCard />

        {/* Feature Importance Horizontal Bar Chart */}
        <section
          aria-labelledby="fi-heading"
          className="aqua-card rounded-2xl p-5 sm:p-6"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3
                id="fi-heading"
                className="font-display text-lg font-bold text-aqua-ink"
              >
                Feature Importance
              </h3>
              <p className="mt-1 text-xs text-aqua-muted">
                Sorted Gini impurity contribution for tree-based classifiers
                (Logistic Regression importance is omitted rather than
                fabricated).
              </p>
            </div>

            <div
              role="group"
              aria-label="Select model for feature importance"
              className="flex shrink-0 gap-2"
            >
              <button
                type="button"
                aria-pressed={importanceModel === 'randomForest'}
                onClick={() => setImportanceModel('randomForest')}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua-teal ${
                  importanceModel === 'randomForest'
                    ? 'border-aqua-teal bg-aqua-teal text-navy-950 shadow-sm'
                    : 'border-slate-400/20 bg-navy-950/75 text-aqua-ink hover:border-aqua-teal/50'
                }`}
              >
                Random Forest
              </button>
              <button
                type="button"
                aria-pressed={importanceModel === 'decisionTree'}
                onClick={() => setImportanceModel('decisionTree')}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua-teal ${
                  importanceModel === 'decisionTree'
                    ? 'border-aqua-cyan bg-aqua-cyan text-navy-950 shadow-sm'
                    : 'border-slate-400/20 bg-navy-950/75 text-aqua-ink hover:border-aqua-cyan/50'
                }`}
              >
                Decision Tree
              </button>
            </div>
          </div>

          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={featureImportanceData}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
              >
                <CartesianGrid
                  stroke="rgba(148, 163, 184, 0.12)"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  unit="%"
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  axisLine={{ stroke: 'rgba(148, 163, 184, 0.2)' }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={108}
                  tick={{ fill: '#F1F5F9', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(56, 189, 248, 0.06)' }}
                  content={
                    <ChartTooltip valueFormatter={(val) => `${val}%`} />
                  }
                />
                <Bar
                  dataKey="importancePct"
                  name={
                    importanceModel === 'randomForest'
                      ? 'Random Forest Importance'
                      : 'Decision Tree Importance'
                  }
                  fill={
                    importanceModel === 'randomForest' ? '#14B8A6' : '#38BDF8'
                  }
                  radius={[0, 6, 6, 0]}
                  isAnimationActive={!shouldReduceMotion}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <p className="mt-3 flex items-start gap-2 text-xs text-aqua-muted">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-aqua-cyan" />
            <span>
              Feature importance indicates how strongly a feature contributes to
              splits inside the trained model and is not a direct measure of
              drinking-water safety.
            </span>
          </p>
        </section>
      </div>

      {/* Methodology & Honest Limitations */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="methodology-heading"
          className="aqua-card rounded-2xl p-5 sm:p-6"
        >
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-aqua-cyan" />
            <h3
              id="methodology-heading"
              className="font-display text-lg font-bold text-aqua-ink"
            >
              Training &amp; Evaluation Methodology
            </h3>
          </div>
          <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-slate-300">
            <li>
              • <strong className="text-aqua-ink">Data Split:</strong>{' '}
              Stratified 80/20 train/test split with{' '}
              <code className="text-aqua-teal-light">random_state=42</code> (
              {datasetStats.totalSamples.toLocaleString()} total samples →{' '}
              {datasetStats.testSamples} held-out test samples).
            </li>
            <li>
              • <strong className="text-aqua-ink">Preprocessing:</strong>{' '}
              <code className="text-aqua-teal-light">
                SimpleImputer(strategy=&apos;median&apos;)
              </code>{' '}
              in every pipeline, plus{' '}
              <code className="text-aqua-teal-light">StandardScaler</code> for
              Logistic Regression.
            </li>
            <li>
              • <strong className="text-aqua-ink">Evaluated Classifiers:</strong>{' '}
              Random Forest (100 trees, max_depth=10), Decision Tree
              (max_depth=6), and Logistic Regression (balanced class weights).
            </li>
            <li>
              • <strong className="text-aqua-ink">Classification Rule:</strong>{' '}
              Potable-class probability threshold of{' '}
              <strong className="text-aqua-ink">0.5</strong>.
            </li>
          </ul>
        </section>

        <section
          aria-labelledby="perf-limits-heading"
          className="rounded-2xl border border-aqua-amber/30 bg-aqua-amber/10 p-5 sm:p-6"
        >
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="h-5 w-5 text-aqua-amber" />
            <h3
              id="perf-limits-heading"
              className="font-display text-lg font-bold text-aqua-ink"
            >
              Limitations &amp; Interpretation Constraints
            </h3>
          </div>
          <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-slate-200">
            <li>
              • Random Forest reported test accuracy is{' '}
              <strong className="text-aqua-ink">64.8%</strong>, with{' '}
              <strong className="text-aqua-ink">47.3%</strong> potable-class
              recall—meaning over half of true potable test samples are missed.
            </li>
            <li>
              • The dataset exhibits class imbalance (
              <strong className="text-aqua-ink">61.0%</strong> non-potable vs.{' '}
              <strong className="text-aqua-ink">39.0%</strong> potable).
            </li>
            <li>
              • Decision Tree is evaluated in benchmarks (62.7% accuracy) but is
              unavailable for interactive browser prediction.
            </li>
            <li>
              • Model probabilities are not certified safety scores; official
              laboratory testing is required for drinking-water safety
              decisions.
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
