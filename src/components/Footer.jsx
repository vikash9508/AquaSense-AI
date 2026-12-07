import AquaLogo from './AquaLogo';

const QUICK_LINKS = [
  { id: 'home', href: '#home', label: 'Overview' },
  { id: 'predict', href: '#predict', label: 'Analyze Water' },
  { id: 'analytics', href: '#analytics', label: 'Analytics' },
];

export default function Footer({ activePage, onNavigate }) {
  return (
    <footer className="border-t border-slate-400/15 bg-navy-950/95">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.4fr] lg:items-start">
          {/* Brand */}
          <div className="flex items-start gap-3">
            <AquaLogo className="mt-0.5 h-8 w-8 shrink-0" />
            <div>
              <p className="font-display text-base font-bold tracking-tight text-aqua-ink">
                AquaSense <span className="text-aqua-teal">AI</span>
              </p>
              <p className="text-xs font-medium text-aqua-teal-light">
                Intelligent Water Quality Analytics
              </p>
              <p className="mt-2 max-w-xs text-xs leading-relaxed text-aqua-muted">
                Data-driven insights powered by machine learning.
              </p>
            </div>
          </div>

          {/* Quick Links */}
          <nav aria-label="Footer navigation">
            <p className="text-xs font-semibold uppercase tracking-wider text-aqua-ink">
              Quick Links
            </p>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 sm:flex-col sm:gap-y-2">
              {QUICK_LINKS.map(({ id, href, label }) => {
                const isActive = activePage === id;
                return (
                  <li key={id}>
                    <a
                      href={href}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={(event) => {
                        event.preventDefault();
                        onNavigate?.(id);
                      }}
                      className={`inline-flex text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua-teal ${
                        isActive
                          ? 'text-aqua-teal-light'
                          : 'text-aqua-muted hover:text-aqua-ink'
                      }`}
                    >
                      {label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Disclaimer */}
          <div className="rounded-2xl border border-slate-400/15 bg-navy-850/70 p-4">
            <p className="text-xs font-semibold text-aqua-ink">
              Screening Notice
            </p>
            <p className="mt-1 text-xs leading-relaxed text-aqua-muted">
              ML screening results do not replace certified laboratory water
              testing.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-slate-400/15 pt-6 text-xs text-aqua-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 AquaSense AI.</p>
          <p className="text-aqua-teal-light/90">
            Privacy-first · Browser-based ML
          </p>
        </div>
      </div>
    </footer>
  );
}
