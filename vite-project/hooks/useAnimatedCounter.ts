import { useState, useEffect, useRef } from 'react';

export const useAnimatedCounter = (targetValue: number, duration: number = 300) => {
  const [currentValue, setCurrentValue] = useState(0);
  const frameRef = useRef<number | null>(null);
  const initialTargetRef = useRef<number>(targetValue);

  useEffect(() => {
    // Initialize currentValue to targetValue on first mount or if target is 0 (reset)
    // This avoids an initial animation from 0 if the first targetValue is non-zero.
    if (initialTargetRef.current !== targetValue || targetValue === 0) {
      setCurrentValue(targetValue === 0 ? 0 : initialTargetRef.current);
      initialTargetRef.current = targetValue;
    }
    
    let startValue = currentValue;

    // If target is 0 (like a reset), ensure animation starts from current or goes to 0 quickly.
    // If target is significantly different, start fresh from 0 for a clear "new value" feel.
    if (targetValue === 0 ) {
        startValue = currentValue; // Animate down to 0
    } else if (Math.abs(targetValue - startValue) > targetValue * 0.8 && startValue !== 0) { 
        // If the change is drastic and not starting from 0, consider starting animation from 0
        // This is a heuristic, can be adjusted. For WPM/Accuracy, usually goes 0 -> X or X -> Y.
        // For now, let's keep it simple: always animate from the current display value.
    }


    const startTime = performance.now();

    const animate = (timestamp: number) => {
      const elapsedTime = timestamp - startTime;
      const progress = Math.min(elapsedTime / duration, 1);
      
      const newDisplayValue = Math.round(startValue + (targetValue - startValue) * progress);
      setCurrentValue(newDisplayValue);

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      } else {
        setCurrentValue(targetValue); // Ensure it ends exactly on target
      }
    };

    // Only animate if the targetValue is different from the currently displayed value
    if (currentValue !== targetValue) {
        frameRef.current = requestAnimationFrame(animate);
    } else {
        // If they are the same, ensure the state reflects the targetValue if it was somehow different initially.
        setCurrentValue(targetValue);
    }


    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, [targetValue, duration]); // Removed currentValue from deps, managed internally

  // Effect to handle initial state correctly and resets
  useEffect(() => {
    setCurrentValue(targetValue);
  }, [targetValue]);


  return currentValue;
};