export type CodeHealthItemId = 'code-graph' | 'code-wiki' | 'constitutions' | 'run-evidence';

export interface CodeHealthLink {
  readonly href: '#telemetry';
  readonly label: string;
}

export interface CodeHealthItem {
  readonly id: CodeHealthItemId;
  readonly title: string;
  readonly description: string;
  readonly link?: CodeHealthLink;
}

export const CODE_HEALTH_HEADING =
  'Code Health: keep the codebase maintainable with every change';

export const CODE_HEALTH_LEAD =
  'Code Health is part of every ticket, not a separate scan. The same context and rules that shape one change protect the next one.';

export const CODE_HEALTH_ITEMS: readonly CodeHealthItem[] = [
  {
    id: 'code-graph',
    title: 'Code Graph & blast radius',
    description:
      'Before planning, the Architect maps affected modules and their dependents. A wide blast radius routes the ticket to Full Spec and a deeper audit.',
  },
  {
    id: 'code-wiki',
    title: 'Code Wiki',
    description:
      'Ask how existing behavior works in the web app or the VS Code sidebar, then turn an insight into a Feature Request.',
  },
  {
    id: 'constitutions',
    title: 'Factory Constitutions',
    description:
      'Every role reuses canonical modules instead of duplicating helpers and leaves no placeholders behind.',
  },
  {
    id: 'run-evidence',
    title: 'Run evidence',
    description:
      'Time Points and the AI Telemetry Analyst show how a settings change affected cost, duration and review loops.',
    link: {
      href: '#telemetry',
      label: 'See telemetry',
    },
  },
];
