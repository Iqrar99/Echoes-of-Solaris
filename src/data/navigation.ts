export interface NavItem {
  label: string;
  href: string;
}

/** Primary navigation (spec §24). New content types add an entry here; search lives in the header field. */
export const primaryNavigation: NavItem[] = [
  { label: 'Beranda', href: '/' },
  { label: 'Resonator', href: '/resonators' },
  { label: 'Main Story', href: '/main-story' },
  { label: 'Companion Quest', href: '/companion-quests' },
];
