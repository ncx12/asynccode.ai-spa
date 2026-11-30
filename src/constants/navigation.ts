export interface NavLinkItem {
  readonly href: string;
  readonly label: string;
}

export const NAV_LINKS: readonly NavLinkItem[] = [
  { href: '#how', label: 'How it works' },
  { href: '#capabilities', label: 'Capabilities' },
  { href: '#comparison', label: 'Comparison' },
  { href: '#use-cases', label: 'Use cases' },
];
