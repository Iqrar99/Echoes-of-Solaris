/**
 * Serves audio from the R2 bucket on the site's own origin (`/audio/<key>`), so playback never depends on the
 * bucket's r2.dev host. Some networks refuse *.r2.dev outright (ERR_CONNECTION_REFUSED), which broke every player for
 * those visitors. Set `PUBLIC_R2_URL=/audio` in the Pages environment and bind the bucket as `AUDIO_BUCKET`.
 *
 * Range requests pass straight to R2 so seeking and Android playback work; conditional requests (ETag) let browsers
 * reuse what they already have.
 */
import { audioKey } from '../../src/lib/audio-key';

interface Env {
  AUDIO_BUCKET: R2Bucket;
}

const CACHE_CONTROL = 'public, max-age=86400';

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  }
  const key = audioKey(new URL(request.url).pathname);
  if (!key) return new Response('Not found', { status: 404 });

  if (request.method === 'HEAD') {
    const head = await env.AUDIO_BUCKET.head(key);
    if (!head) return new Response('Not found', { status: 404 });
    return new Response(null, { headers: baseHeaders(head, head.size) });
  }

  const object = await env.AUDIO_BUCKET.get(key, { range: request.headers, onlyIf: request.headers });
  if (!object) return new Response('Not found', { status: 404 });
  // A failed precondition (If-None-Match matched) returns metadata without a body.
  if (!('body' in object)) return new Response(null, { status: 304, headers: baseHeaders(object) });

  const partial = object.range !== undefined && request.headers.has('range');
  const { offset, length } = byteSpan(object.range, object.size);
  const headers = baseHeaders(object, partial ? length : object.size);
  if (partial) headers.set('Content-Range', `bytes ${offset}-${offset + length - 1}/${object.size}`);
  return new Response(object.body, { status: partial ? 206 : 200, headers });
};

/** First byte and length of what R2 returned, from any of its range shapes (offset, length or suffix). */
function byteSpan(range: R2Range | undefined, size: number): { offset: number; length: number } {
  if (!range) return { offset: 0, length: size };
  // R2 can return every key with the unused ones undefined, so read values, not key presence.
  const { offset, length, suffix } = range as { offset?: number; length?: number; suffix?: number };
  if (suffix !== undefined) {
    const span = Math.min(suffix, size);
    return { offset: size - span, length: span };
  }
  const start = offset ?? 0;
  return { offset: start, length: length ?? size - start };
}

function baseHeaders(object: R2Object, contentLength?: number): Headers {
  const headers = new Headers({
    'Accept-Ranges': 'bytes',
    'Cache-Control': CACHE_CONTROL,
    'Content-Type': 'audio/mp4',
    ETag: object.httpEtag,
    'X-Content-Type-Options': 'nosniff',
  });
  if (contentLength !== undefined) headers.set('Content-Length', String(contentLength));
  return headers;
}
