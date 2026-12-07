import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

export default function AnimatedCounter({
  value,
  decimals = 0,
  suffix = '',
  durationMs = 950,
}) {
  const shouldReduceMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(
    shouldReduceMotion ? value : 0
  );

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplayValue(value);
      return undefined;
    }

    let frameId = 0;
    const startTime = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - startTime) / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(value * eased);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value, durationMs, shouldReduceMotion]);

  const formatted =
    decimals > 0
      ? displayValue.toFixed(decimals)
      : Math.round(displayValue).toLocaleString();

  return (
    <span className="tabular-nums">
      {formatted}
      {suffix}
    </span>
  );
}
