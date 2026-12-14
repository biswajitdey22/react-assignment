import { useState, useEffect } from 'react';

/**
 * Custom debounce hook to delay rapid search input triggers
 */
export const useDebounce = (value, delayMs = 450) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debouncedValue;
};
