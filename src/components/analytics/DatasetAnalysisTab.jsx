import { useMemo, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  CopyCheck,
  Database,
  FlaskConical,
  Info,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import datasetStats from '../../data/datasetStats.json';
import ChartTooltip from './ChartTooltip';
import CorrelationHeatmap from './CorrelationHeatmap';

const CLASS_COLORS = ['#14B8A6', '#F59E0B'];

export default function DatasetAnalysisTab() {
  const shouldReduceMotion = useReducedMotion();
  const [selectedFeature, setSelectedFeature] = useState(
    datasetStats.features[0]
  );

  const totalMissingValues = useMemo(
    () =>
      Object.values(datasetStats.missingCounts).reduce((sum, n) => sum + n, 0),
    []
  );

  const summaryCards = [
    {
      label: 'Total Samples',
      value: datasetStats.totalSamples.toLocaleString(),
      detail: `${datasetStats.testSamples} held out for testing (20%)`,
      icon: Database,
    },
    {
      label: 'Input Features',
      value: String(datasetStats.features.length),
      detail: 'Nine physicochemical measurements',
      icon: FlaskConical,
    },
    {
      label: 'Total Missing Values',
      value: totalMissingValues.toLocaleString(),
      detail: `Across ${datasetStats.rowsWithMissing.toLocaleString()} incomplete rows`,
      icon: AlertCircle,
    },
    {
      label: 'Duplicate Rows',
      value: String(datasetStats.duplicates),
      detail: 'Verified across all 3,276 samples',
      icon: CopyCheck,
    },
  ];

  const classDistributionData = useMemo(() => {
    const { potable, notPotable } = datasetStats.classCounts;
    const total = potable + notPotable;
    return [
      {
        name: 'Potable (1)',
        value: potable,
        pct: ((potable / total) * 100).toFixed(1),
      },
      {
        name: 'Non-potable (0)',
        value: notPotable,
        pct: ((notPotable / total) * 100).toFixed(1),
      },
    ];
  }, []);

  const missingChartData = useMemo(
    () =>
      datasetStats.features
        .map((feature, idx) => ({
          feature,
          label: datasetStats.featureLabels[idx],
          missing: datasetStats.missingCounts[feature],
          pct: (
            (datasetStats.missingCounts[feature] / datasetStats.totalSamples) *
            100
          ).toFixed(1),
        }))
        .sort((a, b) => b.missing - a.missing),
    []
  );

  const selectedIndex = datasetStats.features.indexOf(selectedFeature);
  const selectedLabel = datasetStats.featureLabels[selectedIndex];
  const selectedUnit = datasetStats.units[selectedIndex];

  const histogramData = useMemo(() => {
    const hist = datasetStats.histograms[selectedFeature];
    return hist.h0.map((nonPotableCount, idx) => {
      const start = hist.edges[idx];
      const end = hist.edges[idx + 1];
      const formatEdge = (n) =>
        Math.abs(n) >= 1000 ? Math.round(n).toLocaleString() : n.toFixed(1);
      return {
        binLabel: formatEdge(start),
        rangeLabel: `${start} – ${end}${selectedUnit ? ` ${selectedUnit}` : ''}`,
        nonPotable: nonPotableCount,
        potable: hist.h1[idx],
      };
    });
  }, [selectedFeature, selectedUnit]);

  const correlationDisplayNames = [
    ...datasetStats.featureLabels,
    'Potability',
  ];

  return (
    <div className="space-y-6">
      {/* Dataset Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map(({ label, value, detail, icon: Icon }) => (
          <div key={label} className="aqua-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-aqua-muted">
              <span className="text-xs font-semibold uppercase tracking-wider">
                {label}
              </span>
              <Icon className="h-4 w-4 text-aqua-teal" />
            </div>
            <p className="mt-3 font-display text-3xl font-extrabold tabular-nums text-aqua-ink">
              {value}
            </p>
            <p className="mt-1 text-xs text-aqua-muted">{detail}</p>
          </div>
        ))}
      </div>

      {/* Class Distribution & Missing Values */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Class Distribution Donut */}
        <section
          aria-labelledby="class-dist-heading"
          className="aqua-card rounded-2xl p-5 sm:p-6"
        >
          <h3
            id="class-dist-heading"
            className="font-display text-lg font-bold text-aqua-ink"
          >
            Class Distribution
          </h3>
          <p className="mt-1 text-xs text-aqua-muted">
            Non-potable samples outnumber potable samples, creating class
            imbalance across {datasetStats.totalSamples.toLocaleString()} rows.
          </p>

          <div className="mt-4 grid items-center gap-4 sm:grid-cols-[210px_1fr]">
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={classDistributionData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={82}
                    paddingAngle={3}
                    stroke="#050D18"
                    strokeWidth={2}
                    isAnimationActive={!shouldReduceMotion}
                  >
                    {classDistributionData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={CLASS_COLORS[index % CLASS_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    content={
                      <ChartTooltip
                        valueFormatter={(val, _name, item) =>
                          `${Number(val).toLocaleString()} (${item.payload.pct}%)`
                        }
                      />
                    }
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-3">
              {classDistributionData.map((item, idx) => (
                <div
                  key={item.name}
                  className="rounded-xl border border-slate-400/15 bg-navy-950/75 p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-xs font-semibold text-aqua-ink">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: CLASS_COLORS[idx] }}
                      />
                      {item.name}
                    </span>
                    <span className="text-xs font-semibold tabular-nums text-aqua-muted">
                      {item.pct}%
                    </span>
                  </div>
                  <p className="mt-1 font-display text-2xl font-bold tabular-nums text-aqua-ink">
                    {item.value.toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Missing Values Horizontal Bar Chart */}
        <section
          aria-labelledby="missing-values-heading"
          className="aqua-card rounded-2xl p-5 sm:p-6"
        >
          <h3
            id="missing-values-heading"
            className="font-display text-lg font-bold text-aqua-ink"
          >
            Missing Values by Feature
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-aqua-muted">
            Three features contain gaps totaling{' '}
            <strong className="text-aqua-ink">
              {totalMissingValues.toLocaleString()} missing feature values
            </strong>{' '}
            across{' '}
            <strong className="text-aqua-ink">
              {datasetStats.rowsWithMissing.toLocaleString()} rows
            </strong>{' '}
            (some rows miss more than one reading).
          </p>

          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={missingChartData}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
              >
                <CartesianGrid
                  stroke="rgba(148, 163, 184, 0.12)"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  axisLine={{ stroke: 'rgba(148, 163, 184, 0.2)' }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={105}
                  tick={{ fill: '#F1F5F9', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(56, 189, 248, 0.06)' }}
                  content={
                    <ChartTooltip
                      valueFormatter={(val, _name, item) =>
                        `${Number(val).toLocaleString()} (${item.payload.pct}%)`
                      }
                    />
                  }
                />
                <Bar
                  dataKey="missing"
                  name="Missing Values"
                  fill="#38BDF8"
                  radius={[0, 6, 6, 0]}
                  isAnimationActive={!shouldReduceMotion}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <p className="mt-3 flex items-start gap-2 text-xs text-aqua-muted">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-aqua-teal" />
            <span>
              The original scikit-learn pipelines apply{' '}
              <strong className="text-aqua-ink">median imputation</strong>{' '}
              learned strictly from the 80% training split to prevent data
              leakage.
            </span>
          </p>
        </section>
      </div>

      {/* Reusable Interactive Feature Histogram */}
      <section
        aria-labelledby="histogram-heading"
        className="aqua-card rounded-2xl p-5 sm:p-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3
              id="histogram-heading"
              className="font-display text-lg font-bold text-aqua-ink"
            >
              Feature Distribution: {selectedLabel}
              {selectedUnit ? ` (${selectedUnit})` : ''}
            </h3>
            <p className="mt-1 text-xs text-aqua-muted">
              Select a water parameter to compare potable vs. non-potable
              distributions across 20 equal-width bins. Heavy overlap illustrates
              why linear separation is weak.
            </p>
          </div>
          <span className="text-xs text-aqua-muted">
            Missing in {selectedLabel}:{' '}
            <strong className="text-aqua-ink">
              {datasetStats.missingCounts[selectedFeature].toLocaleString()}
            </strong>
          </span>
        </div>

        {/* 9-Parameter Selector */}
        <div
          role="group"
          aria-label="Select feature distribution"
          className="mt-4 flex flex-wrap gap-2"
        >
          {datasetStats.features.map((feature, idx) => {
            const isSelected = feature === selectedFeature;
            return (
              <button
                key={feature}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedFeature(feature)}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua-teal ${
                  isSelected
                    ? 'border-aqua-teal bg-aqua-teal text-navy-950 shadow-sm'
                    : 'border-slate-400/20 bg-navy-950/75 text-aqua-ink hover:border-aqua-teal/50 hover:text-aqua-teal-light'
                }`}
              >
                {datasetStats.featureLabels[idx]}
              </button>
            );
          })}
        </div>

        <div className="mt-5 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={histogramData}
              margin={{ top: 8, right: 12, left: -12, bottom: 8 }}
            >
              <CartesianGrid
                stroke="rgba(148, 163, 184, 0.12)"
                vertical={false}
              />
              <XAxis
                dataKey="binLabel"
                tick={{ fill: '#94A3B8', fontSize: 10 }}
                interval={2}
                axisLine={{ stroke: 'rgba(148, 163, 184, 0.2)' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#94A3B8', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: 'rgba(56, 189, 248, 0.06)' }}
                content={
                  <ChartTooltip
                    labelExtractor={(items, fallback) =>
                      items?.[0]?.payload?.rangeLabel || fallback
                    }
                    valueFormatter={(val) =>
                      `${Number(val).toLocaleString()} samples`
                    }
                  />
                }
              />
              <Legend
                wrapperStyle={{ fontSize: '12px', color: '#94A3B8' }}
              />
              <Bar
                dataKey="nonPotable"
                name="Non-potable (0)"
                fill="#F59E0B"
                radius={[3, 3, 0, 0]}
                isAnimationActive={!shouldReduceMotion}
              />
              <Bar
                dataKey="potable"
                name="Potable (1)"
                fill="#14B8A6"
                radius={[3, 3, 0, 0]}
                isAnimationActive={!shouldReduceMotion}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* 10x10 Correlation Heatmap */}
      <CorrelationHeatmap
        labels={datasetStats.correlationLabels}
        displayNames={correlationDisplayNames}
        matrix={datasetStats.correlationMatrix}
      />
    </div>
  );
}
