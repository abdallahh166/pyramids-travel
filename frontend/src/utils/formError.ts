import type { UseFormSetError } from 'react-hook-form';

/**
 * Apply backend validation errors to react-hook-form.
 * Backend returns validationErrors: Record<string, string[]> (camelCase keys).
 */
export function setValidationErrors<T extends Record<string, unknown>>(
  validationErrors: Record<string, string[] | undefined> | undefined,
  setError: UseFormSetError<T>
): void {
  if (!validationErrors || typeof setError !== 'function') return;
  for (const [field, messages] of Object.entries(validationErrors)) {
    const message = Array.isArray(messages) ? messages[0] : messages;
    if (field && message) setError(field as keyof T & string, { type: 'server', message });
  }
}

/**
 * Get API error message and optional validationErrors from axios error.
 */
export function getApiError(err: unknown): {
  message: string;
  validationErrors?: Record<string, string[]>;
} {
  const res = err && typeof err === 'object' && 'response' in err
    ? (err as { response?: { data?: { message?: string; validationErrors?: Record<string, string[]> } } }).response?.data
    : undefined;
  return {
    message: res?.message ?? (err instanceof Error ? err.message : 'An error occurred'),
    validationErrors: res?.validationErrors,
  };
}
