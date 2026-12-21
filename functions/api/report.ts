/**
 * POST /api/report: a reader's error report from the "Lapor kesalahan" dialog, posted to Discord as an embed.
 *
 * Same origin as the site, so the browser never talks to Discord and the webhook URL stays a secret. Set in the Pages
 * project (Production and Preview): `DISCORD_FEEDBACK_WEBHOOK` and `TURNSTILE_SECRET_KEY` as secrets; the dialog
 * reads the public `PUBLIC_TURNSTILE_SITE_KEY` at build time.
 *
 * Spam defences: Turnstile verified here, a honeypot field, length limits (src/lib/report.ts) and a small rate limit.
 */
import { discordPayload, parseReport } from '../../src/lib/report';

interface Env {
  DISCORD_FEEDBACK_WEBHOOK?: string;
  TURNSTILE_SECRET_KEY?: string;
}

const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 10 * 60 * 1000;
// ponytail: per-isolate memory, so the limit is approximate across Cloudflare locations; move to a Rate Limiting
// rule or KV if spam gets past Turnstile.
const recent = new Map<string, number[]>();

function rateLimited(key: string, now: number): boolean {
  const hits = (recent.get(key) ?? []).filter((time) => now - time < RATE_WINDOW_MS);
  hits.push(now);
  recent.set(key, hits);
  if (recent.size > 5000) recent.clear();
  return hits.length > RATE_LIMIT;
}

const reply = (status: number, body: Record<string, unknown>) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

async function turnstileOk(secret: string, token: string): Promise<boolean> {
  if (!token || token.length > 2048) return false;
  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(10_000),
    });
    const result: { success?: boolean } = await response.json();
    return result.success === true;
  } catch {
    return false;
  }
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const { origin } = new URL(request.url);
  // Only the site's own pages may post here.
  if (request.headers.get('Origin') !== origin) return reply(403, { error: 'forbidden' });
  if (!env.DISCORD_FEEDBACK_WEBHOOK || !env.TURNSTILE_SECRET_KEY) return reply(503, { error: 'unavailable' });

  // Used only as an in-memory key for the rate limit; never stored or sent on.
  const client = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  if (rateLimited(client, Date.now())) return reply(429, { error: 'rate_limited' });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return reply(400, { error: 'invalid' });
  }

  const parsed = parseReport(form);
  // A bot that filled the honeypot gets a normal success so it learns nothing.
  if (!parsed.ok) return parsed.error === 'spam' ? reply(200, { ok: true }) : reply(400, { error: 'invalid' });

  const token = form.get('cf-turnstile-response');
  if (!(await turnstileOk(env.TURNSTILE_SECRET_KEY, typeof token === 'string' ? token : ''))) {
    return reply(403, { error: 'captcha' });
  }

  try {
    const response = await fetch(env.DISCORD_FEEDBACK_WEBHOOK, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(discordPayload(parsed.report, origin, new Date())),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return reply(502, { error: 'upstream' });
  } catch {
    return reply(502, { error: 'upstream' });
  }
  return reply(200, { ok: true });
};
