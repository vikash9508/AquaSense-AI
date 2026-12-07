import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Play, RotateCcw, Sparkles } from 'lucide-react';
import ParameterInputCard from '../components/ParameterInputCard';
import PredictionResultPanel from '../components/PredictionResultPanel';
import datasetStats from '../data/datasetStats.json';
import logisticRegressionModel from '../data/logisticRegressionModel.json';
import modelMetrics from '../data/modelMetrics.json';
import randomForestModel from '../data/randomForestModel.json';
import { runWaterQualityInference } from '../lib/inference';
import {
  createEmptyInputs,
  createPresetInputs,
  PARAMETER_DESCRIPTIONS,
  validateInputsMap,
} from '../lib/validation';

const PRESET_OPTIONS = [
  { key: 'potable', label: 'Potable-class Sample' },
  { key: 'non', label: 'Non-potable-class Sample' },
  { key: 'median', label: 'Median Sample' },
];

export default function PredictionPage() {
  const shouldReduceMotion = useReducedMotion();
  const [inputs, setInputs] = useState(() =>
    createEmptyInputs(datasetStats.features)
  );
  const [activePreset, setActivePreset] = useState(null);
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);
  const [staleNotice, setStaleNotice] = useState(false);

  const handleFieldChange = (feature, nextValue) => {
    setInputs((prev) => ({ ...prev, [feature]: nextValue }));
    setActivePreset(null);
    if (result !== null) {
      setResult(null);
      setStaleNotice(true);
    }
    if (errors[feature]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[feature];
        return copy;
      });
    }
  };

  const handleLoadPreset = (presetKey) => {
    const presetValues = datasetStats.presets[presetKey];
    if (!presetValues) return;
    setInputs(createPresetInputs(datasetStats.features, presetValues));
    setActivePreset(presetKey);
    setErrors({});
    if (result !== null) {
      setResult(null);
      setStaleNotice(true);
    }
  };

  const handleReset = () => {
    setInputs(createEmptyInputs(datasetStats.features));
    setActivePreset(null);
    setErrors({});
    setResult(null);
    setStaleNotice(false);
  };

  const handleAnalyze = (event) => {
    event.preventDefault();
    const validation = validateInputsMap(inputs, datasetStats);
    if (!validation.isValid) {
      setErrors(validation.errors);
      setResult(null);
      setStaleNotice(false);
      return;
    }

    setErrors({});
    setStaleNotice(false);
    const inferenceOutput = runWaterQualityInference(validation.featureVector, {
      rfModel: randomForestModel,
      lrModel: logisticRegressionModel,
    });
    setResult(inferenceOutput);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.35 }}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-aqua-teal/30 bg-aqua-teal/10 px-3 py-1 text-xs font-semibold text-aqua-teal-light">
              <Sparkles className="h-3.5 w-3.5" />
              Client-Side Inference Engine
            </span>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-aqua-ink sm:text-4xl">
              Water Quality Predictor
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-aqua-muted">
              Adjust the nine physicochemical readings or load a dataset sample
              preset. Ranges shown are observed dataset minimums and maximums,
              not universal drinking-water safety limits.
            </p>
          </div>
        </div>

        {/* Preset Toolbar */}
        <section
          aria-label="Sample presets"
          className="aqua-card mt-7 rounded-2xl p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-aqua-muted">
                Presets:
              </span>
              {PRESET_OPTIONS.map(({ key, label }) => {
                const isSelected = activePreset === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleLoadPreset(key)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua-teal ${
                      isSelected
                        ? 'border-aqua-teal bg-aqua-teal text-navy-950 shadow-sm'
                        : 'border-slate-400/20 bg-navy-950/70 text-aqua-ink hover:border-aqua-teal/50 hover:text-aqua-teal-light'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-400/20 bg-navy-950 px-3.5 py-1.5 text-xs font-semibold text-aqua-muted transition hover:border-aqua-amber/50 hover:text-aqua-amber focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua-teal"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
          <p className="mt-2.5 text-xs text-aqua-muted">
            Presets populate representative examples from the dataset and do not
            guarantee a matching classification outcome.
          </p>
        </section>

        {/* Responsive Two-Column Layout */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-start">
          <form
            noValidate
            onSubmit={handleAnalyze}
            className="space-y-4 lg:col-span-7"
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {datasetStats.features.map((feature, index) => {
                const [min, max] = datasetStats.ranges[feature];
                return (
                  <ParameterInputCard
                    key={feature}
                    feature={feature}
                    label={datasetStats.featureLabels[index]}
                    unit={datasetStats.units[index]}
                    description={PARAMETER_DESCRIPTIONS[feature]}
                    min={min}
                    max={max}
                    median={datasetStats.medians[index]}
                    value={inputs[feature]}
                    error={errors[feature]}
                    onChange={handleFieldChange}
                  />
                );
              })}
            </div>

            <div className="aqua-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
              <p className="text-xs text-aqua-muted">
                Runs Random Forest (100 trees) and Logistic Regression directly
                in your browser.
              </p>
              <motion.button
                type="submit"
                whileHover={shouldReduceMotion ? undefined : { y: -1 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-aqua-teal to-aqua-cyan px-6 py-2.5 text-sm font-semibold text-navy-950 shadow-sm transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua-teal"
              >
                <Play className="h-4 w-4 fill-current" />
                Analyze Water Quality
              </motion.button>
            </div>
          </form>

          <aside className="lg:sticky lg:top-24 lg:col-span-5">
            <PredictionResultPanel
              result={result}
              staleNotice={staleNotice}
              validationErrors={errors}
              rfAccuracy={modelMetrics.metrics['Random Forest'].acc}
              lrAccuracy={modelMetrics.metrics['Logistic Regression'].acc}
              testSamples={datasetStats.testSamples}
            />
          </aside>
        </div>
      </motion.div>
    </main>
  );
}
