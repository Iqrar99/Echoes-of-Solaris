/**
 * R2 object key for a request to `/audio/<key>`, or undefined when the path may not be served. Only `.m4a` keys
 * (the one audio format, spec §48) made of plain path segments pass, so the route never exposes other bucket objects
 * or walks out of the audio namespace.
 */
export function audioKey(pathname: string): string | undefined {
  if (!pathname.startsWith('/audio/')) return undefined;
  let key: string;
  try {
    key = decodeURIComponent(pathname.slice('/audio/'.length));
  } catch {
    return undefined;
  }
  const segments = key.split('/');
  const plain = segments.every((segment) => /^[\w.-]+$/.test(segment) && segment !== '.' && segment !== '..');
  return plain && key.endsWith('.m4a') ? key : undefined;
}
