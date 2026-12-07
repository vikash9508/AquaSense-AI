import { motion, useReducedMotion } from 'framer-motion';

export default function ProbabilityGauge({ probability, isPotable }) {
  const shouldReduceMotion = useReducedMotion();
  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(1, Math.max(0, probability));
  const strokeDashoffset = circumference * (1 - clamped);
  const percentage = (clamped * 100).toFixed(1);
  const gradientId = isPotable ? 'gaugePotableGrad' : 'gaugeNonPotableGrad';

  return (
    <div
      className="relative mx-auto flex h-44 w-44 items-center justify-center"
      role="img"
      aria-label={`Random Forest potable-class probability: ${percentage}%`}
    >
      <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90">
        <defs>
          <linearGradient
            id="gaugePotableGrad"
            x1="0"
            y1="0"
            x2="180"
            y2="180"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#14B8A6" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
          <linearGradient
            id="gaugeNonPotableGrad"
            x1="0"
            y1="0"
            x2="180"
            y2="180"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#FB923C" />
          </linearGradient>
        </defs>

        <circle
          cx="90"
          cy="90"
          r={radius}
          fill="none"
          stroke="#122438"
          strokeWidth="13"
        />
        <motion.circle
          cx="90"
          cy="90"
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth="13"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={
            shouldReduceMotion
              ? { strokeDashoffset }
              : { strokeDashoffset: circumference }
          }
          animate={{ strokeDashoffset }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { duration: 0.75, ease: [0.22, 1, 0.36, 1] }
          }
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span
          className={`font-display text-3xl font-extrabold tabular-nums ${
            isPotable ? 'text-aqua-teal-light' : 'text-aqua-amber'
          }`}
        >
          {percentage}%
        </span>
        <span className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-aqua-muted">
          Potable Prob.
        </span>
      </div>
    </div>
  );
}
