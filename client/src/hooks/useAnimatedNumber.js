import { useEffect, useRef, useState } from 'react';

export function useAnimatedNumber(targetValue, duration = 420) {
  const numericTarget = Math.round(Number(targetValue) || 0);
  const [displayValue, setDisplayValue] = useState(numericTarget);
  const previousRef = useRef(numericTarget);

  useEffect(() => {
    const startValue = previousRef.current;
    if (startValue === numericTarget) {
      return undefined;
    }

    let frameId;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(startValue + (numericTarget - startValue) * eased);
      setDisplayValue(next);

      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        previousRef.current = numericTarget;
      }
    };

    frameId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(frameId);
      previousRef.current = numericTarget;
    };
  }, [numericTarget, duration]);

  return displayValue;
}
