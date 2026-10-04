export interface NavItem {
  label: string;
  href: string;
}

/** Primary navigation (spec §24). New content types add an entry here. */
export const primaryNavigation: NavItem[] = [
  { label: 'Beranda', href: '/' },
  { label: 'Karakter', href: '/characters' },
  { label: 'Main Story', href: '/main-story' },
  { label: 'Companion Quest', href: '/companion-quests' },
  { label: 'Cari', href: '/search' },
];
