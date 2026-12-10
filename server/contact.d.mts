import type { RequestListener } from 'node:http';

export type ContactTopic =
  | 'general'
  | 'live-demo'
  | 'enterprise'
  | 'company-automation'
  | 'legal';

export const CONTACT_TOPIC_LABELS: Readonly<Record<ContactTopic, string>>;

export interface ContactPayload {
  email: string;
  message: string;
  topic: ContactTopic;
  page: string;
}

export interface ContactValidationFields {
  email?: string;
  message?: string;
  topic?: string;
  page?: string;
  payload?: string;
}

export type ContactValidationResult =
  | { ok: true; data: ContactPayload }
  | { ok: false; fields: ContactValidationFields };

export interface ContactSmtpConfig {
  host: string;
  port?: number;
  secure?: boolean;
  requireTls?: boolean;
  ignoreTls?: boolean;
  user?: string;
  pass?: string;
  timeoutMs?: number;
  ehloHost?: string;
  servername?: string;
  rejectUnauthorized?: boolean;
}

export interface ContactEmailMessage {
  from: string;
  to: string;
  replyTo: string;
  subject: string;
  text: string;
}

export interface ContactHandlerOptions {
  to?: string;
  from?: string;
  smtp?: ContactSmtpConfig;
  sendMail?: (message: ContactEmailMessage) => Promise<void>;
  maxBodyBytes?: number;
  rateLimitMax?: number;
  rateLimitWindowMs?: number;
  rateLimitMaxEntries?: number;
  trustProxy?: boolean;
  now?: () => number;
}

export function validateContactPayload(payload: unknown): ContactValidationResult;
export function createContactHandler(options?: ContactHandlerOptions): RequestListener;
