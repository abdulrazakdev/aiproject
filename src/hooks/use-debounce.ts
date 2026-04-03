import { useEffect, useState } from "react";

/**
 * Debounce a value by a given delay in milliseconds.
 * Returns the debounced value which only updates after the delay
 * has passed since the last change.
 */
export function useDebounce<T>(value: T, delay: number = 500): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}
