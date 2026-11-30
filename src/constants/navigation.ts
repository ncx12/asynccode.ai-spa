export interface NavLinkItem {
  readonly href: string;
  readonly label: string;
}

export type SocialPlatform = 'linkedin' | 'github' | 'x';

export interface SocialLinkItem {
  readonly platform: SocialPlatform;
  readonly href: string;
  readonly ariaLabel: string;
}

export const NAV_LINKS: readonly NavLinkItem[] = [
  { href: '#how', label: 'How it works' },
  { href: '#capabilities', label: 'Capabilities' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#comparison', label: 'Comparison' },
  { href: '#use-cases', label: 'Use cases' },
];

export const SOCIAL_LINKS: readonly SocialLinkItem[] = [];
