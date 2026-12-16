import { migrate, requireContentMigration } from '@maily-to/migration';
import { render } from '@maily-to/render';
import { z } from 'zod';

import { apiConfigCookie } from '~/lib/api-config.server';
import { serializeZodError } from '~/lib/errors';
import { DEFAULT_PROVIDER } from '~/lib/providers';
import { json } from '~/lib/response';
import { sendEmail } from '~/lib/send-email.server';

import type { Route } from './+types/api.v1.emails.send';

export async function action(args: Route.ActionArgs) {
  const { request } = args;
  if (request.method !== 'POST') {
    return { status: 405, message: 'Method Not Allowed', errors: [] };
  }

  const body = await request.json();
  const schema = z.object({
    previewText: z.string().optional(),
    subject: z.string().min(1, 'Please provide a subject'),
    from: z.string().min(1, 'Please provide a valid email'),
    replyTo: z.string(),
    to: z.string().min(1, 'Please provide a valid email'),
    content: z.string().min(1, 'Please provide a content'),
  });

  const { data: bodyData, error } = schema.safeParse(body);
  if (error) {
    return serializeZodError(error);
  }

  const cookieHeader = request.headers.get('Cookie');
  const cookie = await apiConfigCookie.parse(cookieHeader);
  const provider = cookie?.provider || DEFAULT_PROVIDER;
  const apiKey = cookie?.apiKey || '';

  if (!apiKey) {
    return json(
      {
        message: 'Unauthorized',
        errors: ['Unauthorized'],
      },
      { status: 401 }
    );
  }

  const { content, previewText, from, to, replyTo, subject } = bodyData;
  const parsed = JSON.parse(content);
  const document = requireContentMigration(parsed)
    ? migrate(parsed).json
    : parsed;
  const html = await render(document, {
    preview: previewText,
  });

  const enrichedTo = Array.isArray(to)
    ? to
    : to.split(',').map((email) => {
        return email.trim();
      });

  try {
    await sendEmail({
      provider,
      apiKey,
      from,
      to: enrichedTo,
      replyTo: replyTo || undefined,
      subject,
      html,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to send email';

    return json({ status: 500, message, errors: [message] }, { status: 500 });
  }

  return { status: 'ok' };
}
