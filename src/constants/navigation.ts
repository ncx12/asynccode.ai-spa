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

export const PANEL_REGISTER_URL = 'https://panel.asyncode.ai/en/register';
export const PANEL_REGISTER_FREE_URL = `${PANEL_REGISTER_URL}?plan=free`;
export const PANEL_LOGIN_URL = 'https://panel.asyncode.ai/login';
export const VSCODE_MARKETPLACE_URL = 'https://marketplace.visualstudio.com/items?itemName=asyncode.asyncode-vscode';
export const CONTACT_EMAIL = 'hello@asyncode.ai';

export const NAV_LINKS: readonly NavLinkItem[] = [
  { href: '#how', label: 'How it works', sectionIds: ['how'] },
  { href: '#vscode', label: 'VS Code & MCP', sectionIds: ['vscode'] },
  { href: '#quality', label: 'Quality & Cost', sectionIds: ['quality', 'cost-control'] },
  { href: '#telemetry', label: 'Telemetry & Proof', sectionIds: ['telemetry', 'proof'] },
  { href: '#comparison', label: 'Comparison', sectionIds: ['comparison'] },
  { href: '#pricing', label: 'Pricing', sectionIds: ['pricing'] },
  { href: '#contact', label: 'Contact', sectionIds: ['contact'] },
];

export const SOCIAL_LINKS: readonly SocialLinkItem[] = [];
