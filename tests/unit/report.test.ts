import { afterEach, describe, expect, it, vi } from 'vitest';

import { onRequestPost } from '../../functions/api/report';
import { discordPayload, parseReport, REPORT_LIMITS, reportFormIssue } from '@/lib/report';

const ORIGIN = 'https://echoes-of-solaris.pages.dev';

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  const defaults = {
    category: 'typo',
    message: 'Nama "Huanglong" tertulis "Huanglog".',
    path: '/main-story/chapter-01/act-01',
    title: 'Resonansi Pertama · Chapter 1 Act 01',
  };
  for (const [key, value] of Object.entries({ ...defaults, ...fields })) data.set(key, value);
  return data;
}

describe('parseReport', () => {
  it('accepts a complete report and trims its text', () => {
    const parsed = parseReport(form({ message: '  Salah ketik di paragraf dua.  ', contact: ' iqrar ' }));
    expect(parsed).toEqual({
      ok: true,
      report: {
        category: 'typo',
        message: 'Salah ketik di paragraf dua.',
        contact: 'iqrar',
        path: '/main-story/chapter-01/act-01',
        title: 'Resonansi Pertama · Chapter 1 Act 01',
      },
    });
  });

  it('flags a filled honeypot as spam', () => {
    expect(parseReport(form({ website: 'https://spam.example' }))).toEqual({ ok: false, error: 'spam' });
  });

  it.each([
    ['unknown category', { category: 'hack' }],
    ['inherited key as category', { category: 'toString' }],
    ['short message', { message: 'pendek' }],
    ['long message', { message: 'a'.repeat(REPORT_LIMITS.messageMax + 1) }],
    ['long contact', { contact: 'a'.repeat(REPORT_LIMITS.contact + 1) }],
    ['other origin', { path: '//evil.example/x' }],
    ['absolute URL', { path: 'https://evil.example/' }],
    ['scheme', { path: 'javascript:alert(1)' }],
  ])('rejects %s', (_, fields) => {
    expect(parseReport(form(fields))).toEqual({ ok: false, error: 'invalid' });
  });
});

describe('discordPayload', () => {
  const now = new Date('2026-12-21T03:00:00Z');

  it('builds one embed per category, without pings', () => {
    const parsed = parseReport(form({ category: 'translation', contact: 'iqrar#0' }));
    if (!parsed.ok) throw new Error('expected a valid report');
    const payload = discordPayload(parsed.report, ORIGIN, now);
    expect(payload.allowed_mentions).toEqual({ parse: [] });
    expect(payload.embeds).toHaveLength(1);
    const [embed] = payload.embeds;
    expect(embed?.title).toBe('Laporan: Terjemahan');
    expect(embed?.color).toBe(0xb48cf2);
    expect(embed?.timestamp).toBe('2026-12-21T03:00:00.000Z');
    expect(embed?.fields).toEqual([
      {
        name: 'Halaman',
        value: `[Resonansi Pertama · Chapter 1 Act 01](${ORIGIN}/main-story/chapter-01/act-01)`,
      },
      { name: 'Kontak', value: 'iqrar#0' },
    ]);
  });

  it('leaves out an empty contact, strips brackets and keeps within Discord limits', () => {
    const report = {
      category: 'other' as const,
      message: 'x'.repeat(5000),
      contact: '',
      path: '/resonators/aalto',
      title: '[Aalto] ' + 'y'.repeat(500),
    };
    const [embed] = discordPayload(report, ORIGIN, now).embeds;
    expect(embed?.description.length).toBeLessThanOrEqual(4096);
    expect(embed?.fields).toHaveLength(1);
    expect(embed?.fields[0]?.value).toMatch(
      /^\[Aalto y+…\]\(https:\/\/echoes-of-solaris\.pages\.dev\/resonators\/aalto\)$/,
    );
  });
});

describe('POST /api/report', () => {
  const env = { DISCORD_FEEDBACK_WEBHOOK: 'https://discord.test/webhook', TURNSTILE_SECRET_KEY: 'secret' };

  const call = (body: FormData, headers: Record<string, string> = { Origin: ORIGIN }, bindings = env) =>
    onRequestPost({
      request: new Request(`${ORIGIN}/api/report`, { method: 'POST', body, headers }),
      env: bindings,
    } as unknown as Parameters<typeof onRequestPost>[0]);

  afterEach(() => vi.unstubAllGlobals());

  it('refuses posts from another origin', async () => {
    expect((await call(form({}), { Origin: 'https://evil.example' })).status).toBe(403);
  });

  it('is unavailable until both secrets are set', async () => {
    expect((await call(form({}), { Origin: ORIGIN }, { ...env, DISCORD_FEEDBACK_WEBHOOK: '' })).status).toBe(503);
  });

  it('verifies Turnstile, then posts the embed to the webhook', async () => {
    const fetchMock = vi.fn(async (url: string) =>
      url.includes('siteverify') ? Response.json({ success: true }) : new Response(null, { status: 204 }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const response = await call(form({ 'cf-turnstile-response': 'token' }), {
      Origin: ORIGIN,
      'CF-Connecting-IP': '192.0.2.1',
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    const [, webhook] = fetchMock.mock.calls as unknown as [unknown, [string, RequestInit]];
    expect(webhook[0]).toBe(env.DISCORD_FEEDBACK_WEBHOOK);
    expect(webhook[1].body).not.toContain('192.0.2.1');
  });

  it('rejects a failed Turnstile check without calling Discord', async () => {
    const fetchMock = vi.fn(async () => Response.json({ success: false }));
    vi.stubGlobal('fetch', fetchMock);
    const response = await call(form({ 'cf-turnstile-response': 'bad' }), {
      Origin: ORIGIN,
      'CF-Connecting-IP': '192.0.2.2',
    });
    expect(response.status).toBe(403);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('reports a Discord failure so the reader can retry', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) =>
        url.includes('siteverify') ? Response.json({ success: true }) : new Response(null, { status: 500 }),
      ),
    );
    const response = await call(form({ 'cf-turnstile-response': 'token' }), {
      Origin: ORIGIN,
      'CF-Connecting-IP': '192.0.2.3',
    });
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: 'upstream' });
  });

  it('answers a honeypot hit with success and sends nothing', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const response = await call(form({ website: 'spam' }), { Origin: ORIGIN, 'CF-Connecting-IP': '192.0.2.4' });
    expect(response.status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rate-limits repeated reports from one client', async () => {
    vi.stubGlobal('fetch', vi.fn());
    const statuses = [];
    for (let i = 0; i < 6; i++) {
      const response = await call(form({ message: 'pendek' }), { Origin: ORIGIN, 'CF-Connecting-IP': '192.0.2.5' });
      statuses.push(response.status);
    }
    expect(statuses).toEqual([400, 400, 400, 400, 400, 429]);
  });
});

describe('reportFormIssue', () => {
  const valid = { category: 'typo', message: 'Nama tempat salah tulis.', contact: '', needsToken: false, token: '' };

  it('allows a complete form', () => {
    expect(reportFormIssue(valid)).toBeNull();
    expect(reportFormIssue({ ...valid, needsToken: true, token: 'tok' })).toBeNull();
  });

  it('asks for a category', () => {
    expect(reportFormIssue({ ...valid, category: '' })).toBe('Pilih jenis kesalahan.');
    expect(reportFormIssue({ ...valid, category: 'toString' })).toBe('Pilih jenis kesalahan.');
  });

  it('counts the characters still missing, ignoring surrounding spaces', () => {
    expect(reportFormIssue({ ...valid, message: '   ' })).toMatch(/^Tulis penjelasan/);
    expect(reportFormIssue({ ...valid, message: '  abc  ' })).toBe(
      `Penjelasan kurang ${REPORT_LIMITS.messageMin - 3} karakter lagi.`,
    );
    expect(reportFormIssue({ ...valid, message: 'x'.repeat(REPORT_LIMITS.messageMin) })).toBeNull();
  });

  it('rejects text over the limits', () => {
    expect(reportFormIssue({ ...valid, message: 'x'.repeat(REPORT_LIMITS.messageMax + 1) })).toMatch(/maksimal/);
    expect(reportFormIssue({ ...valid, contact: 'x'.repeat(REPORT_LIMITS.contact + 1) })).toMatch(/^Kontak/);
  });

  it('waits for the Turnstile token only when Turnstile is configured', () => {
    expect(reportFormIssue({ ...valid, needsToken: true })).toBe('Selesaikan verifikasi keamanan.');
  });

  it('never enables the button for a message parseReport would reject', () => {
    for (const message of [
      '',
      'short',
      'x'.repeat(REPORT_LIMITS.messageMin),
      'x'.repeat(REPORT_LIMITS.messageMax + 1),
    ]) {
      const parsed = parseReport(form({ message }));
      expect(reportFormIssue({ ...valid, message }) === null).toBe(parsed.ok);
    }
  });
});
