import { Inboxjot } from 'inboxjot';
import { Resend } from 'resend';

import type { Provider } from './providers';

type SendEmailOptions = {
  provider: Provider;
  apiKey: string;
  from: string;
  to: string[];
  replyTo?: string;
  subject: string;
  html: string;
};

export async function sendEmail(options: SendEmailOptions) {
  const { provider, apiKey, from, to, replyTo, subject, html } = options;

  if (provider === 'inboxjot') {
    const inboxjot = new Inboxjot({ apiKey });
    await inboxjot.emails.send({ from, to, reply_to: replyTo, subject, html });
    return;
  }

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from,
    to,
    replyTo,
    subject,
    html,
  });
  if (error) {
    throw new Error(error.message);
  }
}
