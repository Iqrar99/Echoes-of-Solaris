export const site = {
  name: 'Echoes of Solaris',
  locale: 'id_ID',
  lang: 'id',
  description:
    'Arsip lore Wuthering Waves berbahasa Indonesia: kisah para Resonator, Main Story, dan Quest, lengkap dengan rangkuman audio.',
  /** Sole writer of the archive; named as author in structured data. */
  author: { name: 'Iqrar', url: 'https://github.com/Iqrar99' },
  email: 'wwi_team@protonmail.com',
  social: {
    facebook: 'https://www.facebook.com/groups/wutheringwavesindo',
    discord: 'https://discord.gg/wwi',
    github: 'https://github.com/Iqrar99/Echoes-of-Solaris',
  },
  /** Donation page, linked from the footer and the end of every story page. */
  support: 'https://trakteer.id/iqrar99/tip',
} as const;

/** Where "Lapor kesalahan" links go without JavaScript; with it they open the report dialog instead. */
export const reportFallback = `mailto:${site.email}?subject=${encodeURIComponent('Lapor kesalahan')}`;
