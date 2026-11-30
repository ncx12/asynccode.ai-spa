export interface NavLinkItem {
  readonly href: string;
  readonly label: string;
}

export const NAV_LINKS: readonly NavLinkItem[] = [
  { href: '#usp', label: 'Mocne strony' },
  { href: '#how', label: 'Jak to działa' },
  { href: '#visuals', label: 'Wizualizacje' },
  { href: '#contact', label: 'Kontakt' },
];
