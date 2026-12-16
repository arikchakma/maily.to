export const PROVIDERS = ['inboxjot', 'resend'] as const;

export type Provider = (typeof PROVIDERS)[number];

export const DEFAULT_PROVIDER: Provider = 'inboxjot';

export const PROVIDER_LABELS: Record<Provider, string> = {
  inboxjot: 'Inboxjot',
  resend: 'Resend',
};
