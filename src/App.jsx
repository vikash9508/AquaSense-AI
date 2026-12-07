import { Suspense, lazy, useEffect, useState } from 'react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from 'framer-motion';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';

const PredictionPage = lazy(() => import('./pages/PredictionPage'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'));

function getPageFromHash() {
  if (typeof window === 'undefined') return 'home';
  if (window.location.hash === '#predict') return 'predict';
  if (window.location.hash === '#analytics') return 'analytics';
  return 'home';
}

function AppShell() {
  const [activePage, setActivePage] = useState(getPageFromHash);
  const [analyticsTab, setAnalyticsTab] = useState('dataset');
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const onHashChange = () => setActivePage(getPageFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = (page, tab) => {
    const target =
      page === 'predict'
        ? 'predict'
        : page === 'analytics'
          ? 'analytics'
          : 'home';

    if (target === 'analytics' && (tab === 'dataset' || tab === 'models')) {
      setAnalyticsTab(tab);
    }

    setActivePage(target);
    const nextHash =
      target === 'predict'
        ? '#predict'
        : target === 'analytics'
          ? '#analytics'
          : '#home';

    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <div className="flex min-h-screen flex-col bg-navy-950 text-aqua-ink">
      <Navbar activePage={activePage} onNavigate={handleNavigate} />

      <div className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activePage}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={
              shouldReduceMotion ? { duration: 0 } : { duration: 0.2 }
            }
          >
            {activePage === 'predict' ? (
              <Suspense
                fallback={
                  <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
                    <div className="aqua-card rounded-3xl p-8 text-sm text-aqua-muted">
                      Loading Water Quality Predictor...
                    </div>
                  </main>
                }
              >
                <PredictionPage />
              </Suspense>
            ) : activePage === 'analytics' ? (
              <Suspense
                fallback={
                  <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
                    <div className="aqua-card rounded-3xl p-8 text-sm text-aqua-muted">
                      Loading Dataset &amp; Model Analytics...
                    </div>
                  </main>
                }
              >
                <AnalyticsPage initialTab={analyticsTab} />
              </Suspense>
            ) : (
              <HomePage onNavigate={handleNavigate} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <Footer activePage={activePage} onNavigate={handleNavigate} />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppShell />
    </MotionConfig>
  );
}
