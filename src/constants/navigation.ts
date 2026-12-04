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

export const PANEL_REGISTER_URL = 'https://panel.asyncode.ai/register';
export const PANEL_LOGIN_URL = 'https://panel.asyncode.ai/login';

export const NAV_LINKS: readonly NavLinkItem[] = [
  { href: '#how', label: 'How it works' },
  { href: '#speckit', label: 'SpecKit' },
  { href: '#review', label: 'Review' },
  { href: '#telemetry', label: 'Telemetry' },
  { href: '#live-stream', label: 'Live stream' },
  { href: '#comparison', label: 'Comparison' },
  { href: '#pricing', label: 'Pricing' },
];

export const SOCIAL_LINKS: readonly SocialLinkItem[] = [];
