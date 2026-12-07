import { motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Cpu,
  Database,
  FlaskConical,
  Layers,
  ShieldAlert,
  SlidersHorizontal,
} from 'lucide-react';
import AnimatedCounter from '../components/AnimatedCounter';
import WaterDropletIllustration from '../components/WaterDropletIllustration';
import datasetStats from '../data/datasetStats.json';
import modelMetrics from '../data/modelMetrics.json';

const rfMetrics = modelMetrics.metrics['Random Forest'];
const lrMetrics = modelMetrics.metrics['Logistic Regression'];
const dtMetrics = modelMetrics.metrics['Decision Tree'];

const PROJECT_STATS = [
  {
    label: 'Water Samples',
    value: datasetStats.totalSamples,
    decimals: 0,
    suffix: '',
    detail: `${datasetStats.classCounts.potable.toLocaleString()} potable · ${datasetStats.classCounts.notPotable.toLocaleString()} non-potable`,
    icon: Database,
  },
  {
    label: 'Physicochemical Parameters',
    value: datasetStats.features.length,
    decimals: 0,
    suffix: '',
    detail: 'pH, hardness, solids, sulfate & more',
    icon: FlaskConical,
  },
  {
    label: 'Evaluated ML Models',
    value: Object.keys(modelMetrics.metrics).length,
    decimals: 0,
    suffix: '',
    detail: 'Random Forest, Logistic Regression, Decision Tree',
    icon: Layers,
  },
  {
    label: 'Reported RF Test Accuracy',
    value: Number((rfMetrics.acc * 100).toFixed(1)),
    decimals: 1,
    suffix: '%',
    detail: `Measured on ${datasetStats.testSamples} held-out samples`,
    icon: Activity,
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Enter water quality parameters.',
    description:
      'Input all nine physicochemical measurements via synchronized sliders and numeric fields, or load a representative dataset sample preset.',
    icon: SlidersHorizontal,
  },
  {
    step: '02',
    title: 'Analyze using trained ML models.',
    description:
      'Browser-native inference evaluates 100 serialized Random Forest decision trees alongside standardized Logistic Regression weights with zero backend latency.',
    icon: Cpu,
  },
  {
    step: '03',
    title: 'Explore the prediction and model probabilities.',
    description:
      'Review the primary Random Forest screening verdict, potable-class probability gauge, Logistic Regression comparison, and model agreement.',
    icon: BarChart3,
  },
];

const MODEL_CARDS = [
  {
    name: 'Random Forest',
    badge: 'Primary Prediction Model',
    badgeTone: 'teal',
    status: 'Active in browser predictor (100 trees)',
    metrics: rfMetrics,
    note: 'Primary screening classifier running tree traversal directly in the browser on raw physicochemical values.',
  },
  {
    name: 'Logistic Regression',
    badge: 'Secondary Comparison',
    badgeTone: 'cyan',
    status: 'Active in browser predictor',
    metrics: lrMetrics,
    note: 'Standardized linear baseline running alongside Random Forest to highlight model agreement or disagreement.',
  },
  {
    name: 'Decision Tree',
    badge: 'Evaluated Benchmark',
    badgeTone: 'muted',
    status: 'Not available for interactive browser prediction',
    metrics: dtMetrics,
    note: 'Evaluated on the same test split during training, but its tree node weights are not exported for browser inference.',
  },
];

const formatPct = (val) => `${(val * 100).toFixed(1)}%`;

export default function HomePage({ onNavigate }) {
  const shouldReduceMotion = useReducedMotion();

  const handleExploreModels = () => {
    onNavigate('analytics', 'models');
  };

  const revealProps = shouldReduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 18 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.15 },
        transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
      };

  return (
    <main className="relative overflow-hidden">
      {/* Subtle ambient background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 h-96 w-[44rem] -translate-x-1/2 rounded-full bg-gradient-to-b from-aqua-teal/10 via-aqua-cyan/5 to-transparent blur-3xl"
      />

      <div className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:space-y-12 sm:px-6 sm:py-10">
        {/* Hero Section */}
        <section className="aqua-glass relative overflow-hidden rounded-3xl p-6 sm:p-10 lg:p-12">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                shouldReduceMotion ? { duration: 0 } : { duration: 0.45 }
              }
              className="lg:col-span-7"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-aqua-teal/30 bg-aqua-teal/10 px-3.5 py-1 text-xs font-semibold text-aqua-teal-light">
                <span className="h-1.5 w-1.5 rounded-full bg-aqua-teal" />
                AquaSense AI · ML Water Screening
              </span>

              <h1 className="mt-5 font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-aqua-ink sm:text-5xl">
                Understand Your Water.{' '}
                <span className="bg-gradient-to-r from-aqua-teal-light to-aqua-cyan bg-clip-text text-transparent">
                  Make Informed Decisions.
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-aqua-muted sm:text-lg">
                AquaSense AI brings trained scikit-learn potability models
                directly into your browser—evaluate nine physicochemical water
                readings instantaneously with transparent probabilities and real
                test benchmarks.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <motion.button
                  type="button"
                  whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                  onClick={() => onNavigate('predict')}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-aqua-teal to-aqua-cyan px-6 py-3 text-sm font-semibold text-navy-950 shadow-sm transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua-teal"
                >
                  Analyze Water
                  <ArrowRight className="h-4 w-4" />
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                  onClick={handleExploreModels}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-400/25 bg-navy-800/70 px-6 py-3 text-sm font-semibold text-aqua-ink transition hover:border-aqua-cyan/50 hover:text-aqua-cyan focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua-cyan"
                >
                  Explore Models
                  <ArrowRight className="h-4 w-4" />
                </motion.button>
              </div>
            </motion.div>

            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.55, delay: 0.08 }
              }
              className="lg:col-span-5"
            >
              <WaterDropletIllustration />
            </motion.div>
          </div>
        </section>

        {/* Project Statistics */}
        <motion.section
          {...revealProps}
          aria-labelledby="stats-heading"
          className="space-y-6"
        >
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                id="stats-heading"
                className="font-display text-2xl font-bold tracking-tight text-aqua-ink sm:text-3xl"
              >
                Dataset &amp; Benchmark Snapshot
              </h2>
              <p className="mt-1 text-sm text-aqua-muted">
                Verified figures extracted directly from the training dataset
                and held-out test evaluation.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PROJECT_STATS.map(
              ({ label, value, decimals, suffix, detail, icon: Icon }) => (
                <div
                  key={label}
                  className="aqua-card rounded-2xl p-5 transition-colors hover:border-aqua-teal/35"
                >
                  <div className="flex items-center justify-between text-aqua-muted">
                    <span className="text-xs font-semibold uppercase tracking-wider">
                      {label}
                    </span>
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-aqua-teal/20 bg-aqua-teal/10 text-aqua-teal">
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="mt-3 font-display text-3xl font-extrabold text-aqua-ink">
                    <AnimatedCounter
                      value={value}
                      decimals={decimals}
                      suffix={suffix}
                    />
                  </p>
                  <p className="mt-1.5 text-xs text-aqua-muted">{detail}</p>
                </div>
              )
            )}
          </div>
        </motion.section>

        {/* How It Works */}
        <motion.section
          {...revealProps}
          aria-labelledby="workflow-heading"
          className="space-y-6"
        >
          <div>
            <h2
              id="workflow-heading"
              className="font-display text-2xl font-bold tracking-tight text-aqua-ink sm:text-3xl"
            >
              How It Works
            </h2>
            <p className="mt-1 text-sm text-aqua-muted">
              Three transparent steps from raw sample readings to client-side
              model screening.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {WORKFLOW_STEPS.map(({ step, title, description, icon: Icon }) => (
              <div
                key={step}
                className="aqua-card flex flex-col justify-between rounded-2xl p-6 transition-colors hover:border-aqua-cyan/35"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-display text-xs font-bold tracking-widest text-aqua-cyan">
                      STEP {step}
                    </span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-aqua-cyan/20 bg-aqua-cyan/10 text-aqua-cyan">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-aqua-ink">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-aqua-muted">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.section>

        {/* Model Overview */}
        <motion.section
          {...revealProps}
          id="model-overview"
          aria-labelledby="models-heading"
          className="space-y-6"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                id="models-heading"
                className="font-display text-2xl font-bold tracking-tight text-aqua-ink sm:text-3xl"
              >
                Model Overview
              </h2>
              <p className="mt-1 text-sm text-aqua-muted">
                All three classifiers were trained on the same 80/20 split and
                scored on {datasetStats.testSamples} test samples.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('predict')}
              className="inline-flex items-center gap-1.5 self-start text-xs font-semibold text-aqua-teal-light transition hover:text-aqua-cyan focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua-teal sm:self-auto"
            >
              Open Interactive Predictor
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {MODEL_CARDS.map(
              ({ name, badge, badgeTone, status, metrics, note }) => {
                const isPrimary = badgeTone === 'teal';
                const badgeClass =
                  badgeTone === 'teal'
                    ? 'border-aqua-teal/35 bg-aqua-teal/15 text-aqua-teal-light'
                    : badgeTone === 'cyan'
                      ? 'border-aqua-cyan/35 bg-aqua-cyan/15 text-aqua-cyan'
                      : 'border-slate-400/25 bg-navy-800 text-aqua-muted';

                return (
                  <div
                    key={name}
                    className={`aqua-card flex flex-col justify-between rounded-2xl p-6 ${
                      isPrimary
                        ? 'border-aqua-teal/40 ring-1 ring-aqua-teal/20'
                        : ''
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display text-xl font-bold text-aqua-ink">
                          {name}
                        </h3>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badgeClass}`}
                        >
                          {badge}
                        </span>
                      </div>

                      <p className="mt-2 flex items-center gap-1.5 text-xs text-aqua-muted">
                        <CheckCircle2
                          className={`h-3.5 w-3.5 shrink-0 ${
                            badgeTone === 'muted'
                              ? 'text-aqua-muted'
                              : 'text-aqua-teal'
                          }`}
                        />
                        {status}
                      </p>

                      <div className="mt-5 grid grid-cols-2 gap-2.5">
                        <div className="rounded-xl border border-slate-400/10 bg-navy-950/70 p-3">
                          <span className="text-[11px] text-aqua-muted">
                            Accuracy
                          </span>
                          <p className="mt-0.5 font-display text-xl font-bold tabular-nums text-aqua-ink">
                            {formatPct(metrics.acc)}
                          </p>
                        </div>
                        <div className="rounded-xl border border-slate-400/10 bg-navy-950/70 p-3">
                          <span className="text-[11px] text-aqua-muted">
                            Precision
                          </span>
                          <p className="mt-0.5 font-display text-xl font-bold tabular-nums text-aqua-ink">
                            {formatPct(metrics.prec)}
                          </p>
                        </div>
                        <div className="rounded-xl border border-slate-400/10 bg-navy-950/70 p-3">
                          <span className="text-[11px] text-aqua-muted">
                            Recall
                          </span>
                          <p className="mt-0.5 font-display text-xl font-bold tabular-nums text-aqua-ink">
                            {formatPct(metrics.rec)}
                          </p>
                        </div>
                        <div className="rounded-xl border border-slate-400/10 bg-navy-950/70 p-3">
                          <span className="text-[11px] text-aqua-muted">
                            F1-Score
                          </span>
                          <p className="mt-0.5 font-display text-xl font-bold tabular-nums text-aqua-ink">
                            {formatPct(metrics.f1)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <p className="mt-4 text-xs leading-relaxed text-aqua-muted">
                      {note}
                    </p>
                  </div>
                );
              }
            )}
          </div>
        </motion.section>

        {/* Limitations & Screening Disclaimer */}
        <motion.section {...revealProps} aria-labelledby="limitations-heading">
          <div className="flex items-start gap-4 rounded-3xl border border-aqua-amber/30 bg-aqua-amber/10 p-6 sm:p-7">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-aqua-amber/30 bg-aqua-amber/15 text-aqua-amber">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="limitations-heading"
                className="font-display text-lg font-bold text-aqua-ink"
              >
                Limitations &amp; Educational Screening Notice
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                AquaSense AI provides educational machine learning screening
                estimates from nine physicochemical parameters in historical
                data—where the best evaluated model achieves{' '}
                <strong className="font-semibold text-aqua-ink">
                  {formatPct(rfMetrics.acc)}
                </strong>{' '}
                test accuracy and omits microbiological contaminants, heavy
                metals, and pesticides. Predictions are{' '}
                <strong className="font-semibold text-aqua-amber">
                  not a substitute for certified laboratory water testing
                </strong>{' '}
                and never certify drinking-water safety.
              </p>
            </div>
          </div>
        </motion.section>
      </div>
    </main>
  );
}
