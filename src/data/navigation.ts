export interface NavLink {
  label: string;
  href: string;
  /** Planned but not published: shown with a "Segera hadir" label and never linked. */
  soon?: boolean;
}

/** A channel that opens a dropdown of links instead of navigating. */
export interface NavMenu {
  label: string;
  items: NavLink[];
}

export type NavItem = NavLink | NavMenu;

/** Primary navigation (spec §24). New content types add an entry here; search lives in the header field. */
export const primaryNavigation: NavItem[] = [
  { label: 'Beranda', href: '/' },
  { label: 'Resonator', href: '/resonators' },
  { label: 'Main Story', href: '/main-story' },
  {
    label: 'Quest',
    items: [
      { label: 'Tales Quest', href: '/tales-quests', soon: true },
      { label: 'Companion Quest', href: '/companion-quests', soon: true },
    ],
  },
];

/** The links an item stands for: itself, or a menu's entries. */
export const navLinks = (item: NavItem): NavLink[] => ('items' in item ? item.items : [item]);
