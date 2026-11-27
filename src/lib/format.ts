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

/** Receiver-readout date, day first with dots, e.g. `26.10.2026`. Always UTC, like the content dates. */
export function formatReadoutDate(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${pad(date.getUTCDate())}.${pad(date.getUTCMonth() + 1)}.${date.getUTCFullYear()}`;
}

const weekdayFormatter = new Intl.DateTimeFormat('id-ID', { weekday: 'long', timeZone: 'UTC' });

/** Indonesian day name, e.g. `Selasa`. UTC like the content dates, so a `YYYY-MM-DD` keeps its own calendar day. */
export function formatWeekday(date: Date): string {
  return weekdayFormatter.format(date);
}

const ROMAN_NUMERALS: [number, string][] = [
  [1000, 'M'],
  [900, 'CM'],
  [500, 'D'],
  [400, 'CD'],
  [100, 'C'],
  [90, 'XC'],
  [50, 'L'],
  [40, 'XL'],
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
];

/** Roman numeral for a positive integer, e.g. a chapter `order` of 4 gives `IV`. */
export function toRoman(value: number): string {
  if (!Number.isInteger(value) || value < 1) {
    throw new Error(`Angka romawi butuh bilangan bulat positif, bukan ${value}`);
  }
  let rest = value;
  let result = '';
  for (const [amount, numeral] of ROMAN_NUMERALS) {
    while (rest >= amount) {
      result += numeral;
      rest -= amount;
    }
  }
  return result;
}

const hoursFormatter = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 });

/** Total reading time for a listing: `25 menit baca`, or `±1,5 jam baca` from an hour up. */
export function formatReadingTotal(minutes: number): string {
  return minutes < 60 ? `${minutes} menit baca` : `±${hoursFormatter.format(minutes / 60)} jam baca`;
}
