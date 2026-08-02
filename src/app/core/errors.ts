/** Turn Supabase / unknown errors into a readable string (avoid "[object Object]"). */
export function formatError(err: unknown): string {
  if (err == null) return 'Unknown error';
  if (typeof err === 'string') return err;
  if (err instanceof Error) return err.message || err.name;

  if (typeof err === 'object') {
    const o = err as Record<string, unknown>;
    const msg = o['message'];
    const details = o['details'];
    const hint = o['hint'];
    const code = o['code'];
    const parts = [msg, details, hint, code ? `code: ${code}` : null]
      .filter((p) => typeof p === 'string' && p.trim().length > 0)
      .map(String);
    if (parts.length) return parts.join(' — ');
    try {
      return JSON.stringify(err);
    } catch {
      return 'Unexpected error object';
    }
  }

  return String(err);
}
