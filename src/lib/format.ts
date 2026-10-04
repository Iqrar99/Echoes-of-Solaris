const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

/** Short Indonesian date for listings, e.g. `4 Okt 2026`. */
export function formatShortDate(date: Date): string {
  return dateFormatter.format(date);
}
