type ErrorSeverity = 'info' | 'warning' | 'error' | 'fatal';

interface ErrorReport {
  message: string;
  severity: ErrorSeverity;
  context?: Record<string, unknown>;
  error?: unknown;
}

interface StoredReport extends ErrorReport {
  timestamp: number;
  url: string;
}

const errorBuffer: StoredReport[] = [];
const MAX_BUFFER = 50;

/**
 * Report an error to console and buffer it for later inspection.
 * Future-proof: add Sentry/external service hook here without changing call sites.
 */
export function reportError(report: ErrorReport): void {
  console.error(`[${report.severity.toUpperCase()}]`, report.message, report.context, report.error);

  if (errorBuffer.length >= MAX_BUFFER) errorBuffer.shift();
  errorBuffer.push({
    ...report,
    timestamp: Date.now(),
    url: window.location.pathname,
  });
}

/**
 * Get buffered error reports for debug inspection.
 */
export function getErrorBuffer(): readonly StoredReport[] {
  return errorBuffer;
}
