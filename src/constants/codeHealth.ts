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
  'Code Health Engine: 5-pillar scoring, SAST/SCA & Pre-Merge Health Delta';

export const CODE_HEALTH_LEAD =
  'Code Health is part of every ticket, not a separate scan. Asyncode scores SOLID, DRY/KISS, Type Hygiene, SAST/SCA security, and Git churn - blocking quality regressions before merge and turning hotspots into 1-click Feature Requests.';

export const CODE_HEALTH_ITEMS: readonly CodeHealthItem[] = [
  {
    id: 'code-graph',
    title: '5-pillar scoring, Code Graph & hotspots',
    description:
      'Deterministic scoring across placeholders, SOLID, type hygiene, SAST/SCA security, and test/Git-churn hotspots. Before planning, the Architect maps blast radius so wide-impact changes route to Full Spec.',
  },
  {
    id: 'code-wiki',
    title: 'Code Health Advisor & Code Wiki → 1-click FR',
    description:
      'Inspect architectural hotspots or ask Code Wiki how existing modules behave in Web or VS Code, then turn any finding into a scoped refactoring Feature Request in one click.',
  },
  {
    id: 'constitutions',
    title: 'Pre-Merge Health Delta Gate & Constitutions',
    description:
      'Every branch is scored against base before merge under SOLID, DRY, and Zero Placeholder Factory Constitutions so AI-generated diffs never quietly degrade your codebase.',
  },
  {
    id: 'run-evidence',
    title: 'Run evidence & telemetry loop',
    description:
      'Time Points and the AI Telemetry Analyst show how configuration or model changes affected Code Health scores, cost, duration, and review loops.',
    link: {
      href: '#telemetry',
      label: 'See telemetry',
    },
  },
];
