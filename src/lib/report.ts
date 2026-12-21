/**
 * Reader error reports ("Lapor kesalahan"): the form fields, their validation and the Discord embed the Pages Function
 * in `functions/api/report.ts` posts. Framework-free so the browser dialog, the Function and the tests share one set of
 * rules.
 */

export const REPORT_CATEGORIES = {
  typo: { label: 'Salah ketik', color: 0xf5c542 },
  translation: { label: 'Terjemahan', color: 0xb48cf2 },
  lore: { label: 'Fakta lore', color: 0x5aa9e6 },
  audio: { label: 'Audio', color: 0x3fbf9f },
  other: { label: 'Lainnya', color: 0x8d897f },
} as const;

export type ReportCategory = keyof typeof REPORT_CATEGORIES;

export const REPORT_LIMITS = { messageMin: 10, messageMax: 2000, contact: 100, title: 200, path: 300 } as const;

export interface Report {
  category: ReportCategory;
  message: string;
  contact: string;
  /** Site path of the page the report is about, such as `/main-story/chapter-1/act-01`. */
  path: string;
  title: string;
}

export type ReportError = 'invalid' | 'spam';

export type ParsedReport = { ok: true; report: Report } | { ok: false; error: ReportError };

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

const isCategory = (value: string): value is ReportCategory => Object.hasOwn(REPORT_CATEGORIES, value);

/** Validates the submitted form. `website` is a honeypot: people never see it, so any value means a bot. */
export function parseReport(form: FormData): ParsedReport {
  if (text(form.get('website'))) return { ok: false, error: 'spam' };

  const category = text(form.get('category'));
  const message = text(form.get('message'));
  const contact = text(form.get('contact'));
  const path = text(form.get('path'));
  const title = text(form.get('title'));

  const valid =
    isCategory(category) &&
    message.length >= REPORT_LIMITS.messageMin &&
    message.length <= REPORT_LIMITS.messageMax &&
    contact.length <= REPORT_LIMITS.contact &&
    // A site path only: never another origin (`//host`) or a scheme, so the embed link always points at this site.
    /^\/(?!\/)[^\s\\]*$/.test(path) &&
    path.length <= REPORT_LIMITS.path;
  if (!valid) return { ok: false, error: 'invalid' };

  return { ok: true, report: { category, message, contact, path, title: title.slice(0, REPORT_LIMITS.title) } };
}

/**
 * What the dialog still needs before "Kirim laporan" is enabled, as one short Indonesian hint, or `null` when the form
 * can be sent. Mirrors `parseReport` so the button never enables for a report the Function would reject as invalid.
 * `needsToken` is true when Turnstile is configured; `token` is the widget's current response.
 */
export function reportFormIssue(fields: {
  category: string;
  message: string;
  contact: string;
  needsToken: boolean;
  token: string;
}): string | null {
  const message = fields.message.trim();
  if (!isCategory(fields.category)) return 'Pilih jenis kesalahan.';
  if (message.length < REPORT_LIMITS.messageMin) {
    const left = REPORT_LIMITS.messageMin - message.length;
    return message.length === 0
      ? `Tulis penjelasan, minimal ${REPORT_LIMITS.messageMin} karakter.`
      : `Penjelasan kurang ${left} karakter lagi.`;
  }
  if (message.length > REPORT_LIMITS.messageMax) return `Penjelasan maksimal ${REPORT_LIMITS.messageMax} karakter.`;
  if (fields.contact.trim().length > REPORT_LIMITS.contact) return `Kontak maksimal ${REPORT_LIMITS.contact} karakter.`;
  if (fields.needsToken && !fields.token) return 'Selesaikan verifikasi keamanan.';
  return null;
}

const clip = (value: string, max: number) => (value.length > max ? `${value.slice(0, max - 1)}…` : value);

/**
 * Discord webhook body: one embed, titled by category and coloured per category. It carries no IP address or other
 * data the reader did not type. `allowed_mentions` is empty so `@everyone` or a role mention in a message never pings.
 * Lengths stay under Discord's embed limits (title 256, description 4096, field value 1024).
 */
export function discordPayload(report: Report, origin: string, now: Date) {
  const { label, color } = REPORT_CATEGORIES[report.category];
  const url = new URL(report.path, origin).href;
  // Brackets in the title would end the Markdown link text early.
  const linkText = clip(report.title.replace(/[[\]]/g, '') || report.path, 200);
  const fields = [{ name: 'Halaman', value: clip(`[${linkText}](${url})`, 1024) }];
  if (report.contact) fields.push({ name: 'Kontak', value: clip(report.contact, 1024) });

  return {
    allowed_mentions: { parse: [] },
    embeds: [
      {
        title: clip(`Laporan: ${label}`, 256),
        color,
        description: clip(report.message, 4096),
        fields,
        footer: { text: 'Echoes of Solaris · Lapor kesalahan' },
        timestamp: now.toISOString(),
      },
    ],
  };
}
