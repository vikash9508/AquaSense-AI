import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BarChart3, FlaskConical, Home, Menu, X } from 'lucide-react';
import AquaLogo from './AquaLogo';

const NAV_ITEMS = [
  { id: 'home', label: 'Overview', icon: Home },
  { id: 'predict', label: 'Analyze Water', icon: FlaskConical },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
];

export default function Navbar({ activePage, onNavigate }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const handleSelect = (id) => {
    setMobileMenuOpen(false);
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-400/15 bg-navy-950/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="flex items-center gap-3 rounded-xl text-left transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aqua-teal"
        >
          <AquaLogo className="h-9 w-9 shrink-0" />
          <div>
            <span className="font-display text-lg font-bold tracking-tight text-aqua-ink">
              AquaSense <span className="text-aqua-teal">AI</span>
            </span>
            <p className="text-[11px] text-aqua-muted">
              Water Quality Screening
            </p>
          </div>
        </button>

        {/* Desktop navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-2 sm:flex"
        >
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activePage === id;
            return (
              <button
                key={id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleSelect(id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua-teal ${
                  isActive
                    ? 'border-aqua-teal/50 bg-aqua-teal text-navy-950 shadow-sm'
                    : 'border-slate-400/15 bg-navy-850 text-aqua-ink/85 hover:border-aqua-teal/40 hover:text-aqua-teal-light'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            );
          })}
          <span className="ml-1 rounded-full border border-aqua-cyan/20 bg-aqua-cyan/10 px-3 py-1 text-[11px] font-medium text-aqua-cyan">
            Client-Side ML
          </span>
        </nav>

        {/* Mobile menu trigger */}
        <button
          type="button"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-menu"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-400/20 bg-navy-850 text-aqua-ink transition hover:border-aqua-teal/50 hover:text-aqua-teal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua-teal sm:hidden"
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      <AnimatePresence>
        {mobileMenuOpen ? (
          <motion.nav
            id="mobile-nav-menu"
            aria-label="Mobile navigation"
            initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
            transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.2 }}
            className="overflow-hidden border-t border-slate-400/15 bg-navy-950/95 px-4 py-3 sm:hidden"
          >
            <div className="flex flex-col gap-2">
              {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
                const isActive = activePage === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleSelect(id)}
                    className={`flex w-full items-center justify-between rounded-xl border px-4 py-2.5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua-teal ${
                      isActive
                        ? 'border-aqua-teal/50 bg-aqua-teal text-navy-950'
                        : 'border-slate-400/15 bg-navy-850 text-aqua-ink hover:border-aqua-teal/40'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="h-4 w-4" />
                      {label}
                    </span>
                    <span className="text-[11px] opacity-75">
                      {isActive ? 'Active' : ''}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
