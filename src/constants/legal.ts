import type { LegalRoute } from '../lib/route';

export interface LegalSection {
  readonly id: string;
  readonly heading: string;
  readonly paragraphs: readonly string[];
  readonly bullets?: readonly string[];
}

export interface LegalDocument {
  readonly route: LegalRoute;
  readonly title: string;
  readonly documentTitle: string;
  readonly lastUpdated: string;
  readonly intro: string;
  readonly sections: readonly LegalSection[];
}

export const LEGAL_LAST_UPDATED = 'December 4, 2026';

export const LEGAL_CONTACT_EMAIL = 'hello@asyncode.ai';

export const TERMS_OF_SERVICE: LegalDocument = {
  route: 'terms',
  title: 'Terms of Service',
  documentTitle: 'Terms of Service — asyncode.ai',
  lastUpdated: LEGAL_LAST_UPDATED,
  intro:
    'These Terms of Service govern your access to and use of asyncode.ai, including the marketing site at asyncode.ai and the application at panel.asyncode.ai (together, the "Service"). Please read them carefully before creating an account.',
  sections: [
    {
      id: 'acceptance',
      heading: 'Acceptance of these terms',
      paragraphs: [
        'By creating an account or using the Service, you agree to these Terms on behalf of yourself and, where applicable, the organization you represent. If you do not agree, do not use the Service.',
      ],
    },
    {
      id: 'account',
      heading: 'Your account and access security',
      paragraphs: [
        'You must provide accurate registration details and keep them up to date. You are responsible for all activity under your account and for keeping your credentials, connected repositories, and API keys secure.',
      ],
      bullets: [
        'Notify us promptly at hello@asyncode.ai if you suspect unauthorized access.',
        'Workspace owners control who can join a team and which repositories the Service may access.',
        'You must be at least 18 years old, or the age of majority in your jurisdiction, to use the Service.',
      ],
    },
    {
      id: 'plans-billing',
      heading: 'Plans and billing',
      paragraphs: [
        'Paid plans are billed as a flat team fee per billing period, not per seat. Plan prices and included features are listed on our pricing page at the time you subscribe.',
        'Subscriptions renew automatically until cancelled. You can cancel at any time; cancellation takes effect at the end of the current billing period, and fees already paid are non-refundable unless required by law.',
      ],
    },
    {
      id: 'ai-usage',
      heading: 'AI usage: BYOK and Managed AI',
      paragraphs: [
        'The Service runs AI agents on large language models. You choose how that model usage is paid for:',
      ],
      bullets: [
        'BYOK (Bring Your Own Key): you connect your own provider API keys and pay the provider directly. We charge 0% markup on that usage.',
        'Managed AI: we route requests through our provider accounts and bill token usage transparently, as itemized in your usage reports, with no hidden margins.',
        'Model providers apply their own terms and usage policies to the requests made on your behalf.',
      ],
    },
    {
      id: 'ownership',
      heading: 'Ownership of code and outputs',
      paragraphs: [
        'You retain all rights to your repositories, specifications, and other content you provide. Code, pull requests, and other outputs generated for you by the Service belong to you, subject to the terms of the model providers you use.',
        'We retain all rights to the Service itself, including its software, Factory Constitutions, and branding. You grant us only the limited permission needed to operate the Service for you.',
      ],
    },
    {
      id: 'acceptable-use',
      heading: 'Acceptable use',
      paragraphs: ['You agree not to use the Service to:'],
      bullets: [
        'Violate any law or infringe the rights of others, including intellectual property rights.',
        'Build malware, attack systems, or circumvent security controls of any service.',
        'Access repositories or data you are not authorized to use.',
        'Interfere with, overload, or reverse engineer the Service.',
      ],
    },
    {
      id: 'availability-liability',
      heading: 'Availability and limitation of liability',
      paragraphs: [
        'We work to keep the Service available and reliable, but it is provided "as is" and "as available", without warranties of any kind to the extent permitted by law. AI-generated code must be reviewed by you before it is merged or deployed.',
        'To the maximum extent permitted by law, our total liability arising from the Service is limited to the fees you paid us in the twelve months before the event giving rise to the claim, and we are not liable for indirect or consequential damages.',
      ],
    },
    {
      id: 'termination',
      heading: 'Termination',
      paragraphs: [
        'You may stop using the Service and close your account at any time. We may suspend or terminate access if you materially breach these Terms or if required by law. After termination, your data is handled as described in our Privacy Policy.',
      ],
    },
    {
      id: 'changes',
      heading: 'Changes to these terms',
      paragraphs: [
        'We may update these Terms from time to time. We will update the "Last updated" date above and, for material changes, notify account owners by email before the changes take effect. Continued use of the Service after that date means you accept the updated Terms.',
      ],
    },
    {
      id: 'contact',
      heading: 'Contact',
      paragraphs: ['Questions about these Terms? Email us at hello@asyncode.ai.'],
    },
  ],
};

export const PRIVACY_POLICY: LegalDocument = {
  route: 'privacy',
  title: 'Privacy Policy',
  documentTitle: 'Privacy Policy — asyncode.ai',
  lastUpdated: LEGAL_LAST_UPDATED,
  intro:
    'This Privacy Policy explains what information asyncode.ai collects when you use the marketing site and the application at panel.asyncode.ai, how we use it, and the choices you have.',
  sections: [
    {
      id: 'data-we-collect',
      heading: 'Data we collect',
      paragraphs: ['We collect only the data needed to run the Service:'],
      bullets: [
        'Account data: name, email address, organization, and billing details.',
        'Repository data: code and specifications from repositories you connect, processed in isolated git worktrees for each task.',
        'Usage telemetry: task runs, token counts, costs, latency, and review outcomes used for your reports and to operate the Service.',
      ],
    },
    {
      id: 'purpose',
      heading: 'How we use your data',
      paragraphs: [
        'We use your data to provide and secure the Service, run the AI agents you request, produce cost and quality reports, process payments, and communicate with you about your account. We do not sell your personal data, and we do not use your code to train models.',
      ],
    },
    {
      id: 'api-keys',
      heading: 'BYOK API keys',
      paragraphs: [
        'API keys you add for BYOK are encrypted at rest, used only to call the provider you selected, and never displayed in full in the UI or written to logs. You can rotate or remove a key at any time.',
      ],
    },
    {
      id: 'subprocessors',
      heading: 'Subprocessors',
      paragraphs: ['We share data with service providers only as needed to operate the Service:'],
      bullets: [
        'LLM providers you choose, such as Anthropic, OpenAI, and Google, which receive the prompts and code context needed for each task.',
        'Infrastructure and hosting providers that store and process data on our behalf.',
        'Payment processors that handle billing details.',
      ],
    },
    {
      id: 'retention',
      heading: 'Retention and deletion',
      paragraphs: [
        'We keep account data for as long as your account is active. Task worktrees are temporary and cleaned up after use. When you close your account, we delete or anonymize your personal data within a reasonable period, except where we must retain it to meet legal or accounting obligations.',
      ],
    },
    {
      id: 'your-rights',
      heading: 'Your rights (GDPR)',
      paragraphs: [
        'Depending on where you live, including under the EU General Data Protection Regulation (GDPR), you have the right to:',
      ],
      bullets: [
        'Access the personal data we hold about you and receive a copy of it.',
        'Correct inaccurate data or request deletion of your data.',
        'Restrict or object to certain processing, and withdraw consent where processing relies on it.',
        'Lodge a complaint with your local data protection authority.',
      ],
    },
    {
      id: 'local-storage',
      heading: 'Local storage and cookies',
      paragraphs: [
        'The asyncode.ai marketing site uses your browser localStorage to remember your light or dark theme preference and your chat cookie consent choice. We do not set advertising or tracking cookies.',
        'If you accept chat cookies, we load the Chatwoot support widget, which sets functional cookies (such as cw_conversation and cw_user_*) to maintain your support conversation session. Before you consent, or if you reject, Chatwoot is not loaded and no chat requests are made.',
        'You can change or withdraw your consent at any time via "Cookie settings". Withdrawing consent closes and hides the chat widget and prevents it from initializing again until you accept.',
      ],
    },
    {
      id: 'contact',
      heading: 'Contact',
      paragraphs: [
        'To exercise your rights or ask a privacy question, email us at hello@asyncode.ai.',
      ],
    },
  ],
};
