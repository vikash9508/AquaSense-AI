import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { BarChart3, Cpu, Database } from 'lucide-react';
import DatasetAnalysisTab from '../components/analytics/DatasetAnalysisTab';
import ModelPerformanceTab from '../components/analytics/ModelPerformanceTab';

const TABS = [
  { id: 'dataset', label: 'Dataset Analysis', icon: Database },
  { id: 'models', label: 'Model Performance', icon: Cpu },
];

export default function AnalyticsPage({ initialTab = 'dataset' }) {
  const shouldReduceMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState(
    initialTab === 'models' ? 'models' : 'dataset'
  );

  useEffect(() => {
    if (initialTab === 'models' || initialTab === 'dataset') {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.35 }}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-aqua-cyan/30 bg-aqua-cyan/10 px-3 py-1 text-xs font-semibold text-aqua-cyan">
              <BarChart3 className="h-3.5 w-3.5" />
              Exploratory &amp; Benchmark Analytics
            </span>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-aqua-ink sm:text-4xl">
              Dataset &amp; Model Analytics
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-aqua-muted">
              Inspect the 3,276-sample water potability dataset distributions and
              compare held-out test benchmarks across Random Forest, Decision
              Tree, and Logistic Regression.
            </p>
          </div>

          {/* Tab Switcher */}
          <div
            role="tablist"
            aria-label="Analytics sections"
            className="inline-flex self-start rounded-full border border-slate-400/20 bg-navy-850 p-1 sm:self-auto"
          >
            {TABS.map(({ id, label, icon: Icon }) => {
              const isSelected = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua-teal ${
                    isSelected
                      ? 'bg-aqua-teal text-navy-950 shadow-sm'
                      : 'text-aqua-muted hover:text-aqua-ink'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-7" role="tabpanel">
          {activeTab === 'models' ? (
            <ModelPerformanceTab />
          ) : (
            <DatasetAnalysisTab />
          )}
        </div>
      </motion.div>
    </main>
  );
}
