import { lazy, ComponentType } from 'react';

/**
 * Wraps React.lazy with a retry mechanism for chunk load failures.
 * If the initial import fails, retries once after 1.5s.
 * If both attempts fail, reloads the page (likely a new deployment).
 */
export function lazyWithRetry<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
): React.LazyExoticComponent<T> {
  return lazy(async () => {
    try {
      return await factory();
    } catch {
      // Retry once after a brief delay
      try {
        await new Promise(r => setTimeout(r, 1500));
        return await factory();
      } catch {
        // Both attempts failed — likely a new deployment invalidated chunks
        window.location.reload();
        return { default: (() => null) as unknown as T };
      }
    }
  });
}
