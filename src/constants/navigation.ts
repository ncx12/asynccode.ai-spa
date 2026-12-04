export interface NavLinkItem {
  readonly href: string;
  readonly sectionIds: readonly string[];
  readonly label: string;
}

export type SocialPlatform = 'linkedin' | 'github' | 'x';

export interface SocialLinkItem {
  readonly platform: SocialPlatform;
  readonly href: string;
  readonly ariaLabel: string;
}

export const PANEL_REGISTER_URL = 'https://panel.asyncode.ai/register';
export const PANEL_LOGIN_URL = 'https://panel.asyncode.ai/login';

export const NAV_LINKS: readonly NavLinkItem[] = [
  { href: '#how', label: 'How it works', sectionIds: ['how'] },
  { href: '#quality', label: 'Quality & Cost', sectionIds: ['quality', 'cost-control'] },
  { href: '#telemetry', label: 'Telemetry & Proof', sectionIds: ['telemetry', 'proof'] },
  { href: '#comparison', label: 'Comparison', sectionIds: ['comparison'] },
  { href: '#pricing', label: 'Pricing', sectionIds: ['pricing'] },
];

export const SOCIAL_LINKS: readonly SocialLinkItem[] = [];
