/**
 * Echoes of Solaris API Worker.
 *
 *   GET  /api/reactions/:contentId
 *   POST /api/reactions
 *   POST /api/reports
 *
 * Endpoints are placeholders until Phase 6 (community features).
 */

export interface Env {
  DB: D1Database;
  GITHUB_REPOSITORY: string;
  TURNSTILE_SECRET_KEY: string;
  DISCORD_WEBHOOK_URL: string;
  GITHUB_TOKEN: string;
}

function json(body: unknown, status = 200): Response {
  return Response.json(body, { status });
}

const notImplemented = () => json({ error: 'not_implemented' }, 501);

export default {
  async fetch(request): Promise<Response> {
    const { pathname } = new URL(request.url);

    if (request.method === 'GET' && /^\/api\/reactions\/[^/]+$/.test(pathname)) {
      return notImplemented();
    }
    if (request.method === 'POST' && pathname === '/api/reactions') {
      return notImplemented();
    }
    if (request.method === 'POST' && pathname === '/api/reports') {
      return notImplemented();
    }
    return json({ error: 'not_found' }, 404);
  },
} satisfies ExportedHandler<Env>;
