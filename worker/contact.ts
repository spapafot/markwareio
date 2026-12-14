/**
 * Contact form endpoint.
 *
 * Runs four checks before anything is sent:
 *   1. Honeypot field must be empty.
 *   2. The form must have been on screen for at least a couple of seconds.
 *   3. Fields must be present and within sane lengths.
 *   4. Turnstile token must verify. A missing secret rejects every submission.
 *
 * Responds with JSON when the client asks for it (the enhanced form does), and
 * with a redirect otherwise, so the form still works with JavaScript disabled.
 */

const LIMITS = {
  name: 120,
  email: 200,
  company: 160,
  project: 6000,
  budget: 60,
} as const;

/** Minimum time on the page before a submission is believable. */
const MIN_FILL_MS = 2_500;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (character) => {
    switch (character) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      default:
        return '&#39;';
    }
  });

function respond(
  request: Request,
  status: number,
  message: string,
  redirectTo: string,
): Response {
  const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');

  if (wantsJson) {
    return new Response(JSON.stringify({ ok: status < 400, message }), {
      status,
      headers: { 'content-type': 'application/json; charset=utf-8' },
    });
  }

  return new Response(null, {
    status: 303,
    headers: { location: new URL(redirectTo, request.url).toString() },
  });
}

async function verifyTurnstile(
  secret: string,
  token: string | undefined,
  ip: string | null,
): Promise<boolean> {
  if (!token) return false;

  const body = new FormData();
  body.append('secret', secret);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);

  try {
    const result = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body,
    });
    const outcome = (await result.json()) as { success?: boolean };
    return outcome.success === true;
  } catch {
    return false;
  }
}

async function onPost(request: Request, env: Env): Promise<Response> {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return respond(request, 400, 'That submission could not be read.', '/contact?error=1');
  }

  const field = (key: string): string => {
    const value = form.get(key);
    return typeof value === 'string' ? value.trim() : '';
  };

  // 1. Honeypot. Report success so bots do not learn what tripped them.
  if (field('website')) {
    return respond(request, 200, 'Thanks, your enquiry is on its way.', '/thank-you');
  }

  // 2. Submission speed. Skipped when `started` is absent (JavaScript disabled).
  const started = Number(field('started'));
  if (Number.isFinite(started) && started > 0 && Date.now() - started < MIN_FILL_MS) {
    return respond(request, 400, 'That was too quick. Please try again.', '/contact?error=1');
  }

  // 3. Field validation.
  const name = field('name');
  const email = field('email');
  const company = field('company');
  const project = field('project');
  const budget = field('budget');

  if (name.length < 2 || name.length > LIMITS.name) {
    return respond(request, 400, 'Please enter your name.', '/contact?error=1');
  }
  if (!EMAIL_PATTERN.test(email) || email.length > LIMITS.email) {
    return respond(request, 400, 'Please enter a valid email address.', '/contact?error=1');
  }
  if (project.length < 10 || project.length > LIMITS.project) {
    return respond(request, 400, 'Please tell us a little about the project.', '/contact?error=1');
  }
  if (company.length > LIMITS.company || budget.length > LIMITS.budget) {
    return respond(request, 400, 'That submission could not be read.', '/contact?error=1');
  }

  // 4. Turnstile. Fails closed: a missing secret is a misconfiguration, and
  // skipping the check would leave the endpoint open to anyone who posts to it
  // directly, whether the page shows the widget or not.
  if (!env.TURNSTILE_SECRET_KEY) {
    console.error('Contact form is not configured: TURNSTILE_SECRET_KEY is required.');
    return respond(
      request,
      500,
      'The form is not available right now. Please email us directly.',
      '/contact?error=1',
    );
  }

  const passed = await verifyTurnstile(
    env.TURNSTILE_SECRET_KEY,
    field('cf-turnstile-response') || undefined,
    request.headers.get('cf-connecting-ip'),
  );
  if (!passed) {
    return respond(
      request,
      400,
      'The anti-spam check did not pass. Please reload and try again.',
      '/contact?error=1',
    );
  }

  const to = env.CONTACT_TO;
  const from = env.CONTACT_FROM;

  if (!env.EMAIL || !to || !from) {
    console.error('Contact form is not configured: EMAIL, CONTACT_TO and CONTACT_FROM are required.');
    return respond(
      request,
      500,
      'The form is not available right now. Please email us directly.',
      '/contact?error=1',
    );
  }

  const lines = [
    `Name:    ${name}`,
    `Email:   ${email}`,
    company ? `Company: ${company}` : null,
    budget ? `Budget:  ${budget}` : null,
    '',
    project,
  ].filter((line): line is string => line !== null);

  try {
    await env.EMAIL.send({
      to,
      from: { email: from, name: 'Markware website' },
      replyTo: email,
      subject: `Project enquiry from ${name}${company ? ` (${company})` : ''}`,
      text: lines.join('\n'),
      html: `<table role="presentation" style="font:15px/1.6 system-ui,sans-serif">
  <tr><td style="padding:2px 12px 2px 0"><strong>Name</strong></td><td>${escapeHtml(name)}</td></tr>
  <tr><td style="padding:2px 12px 2px 0"><strong>Email</strong></td><td><a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></td></tr>
  ${company ? `<tr><td style="padding:2px 12px 2px 0"><strong>Company</strong></td><td>${escapeHtml(company)}</td></tr>` : ''}
  ${budget ? `<tr><td style="padding:2px 12px 2px 0"><strong>Budget</strong></td><td>${escapeHtml(budget)}</td></tr>` : ''}
</table>
<hr style="border:0;border-top:1px solid #ddd;margin:16px 0">
<p style="font:15px/1.6 system-ui,sans-serif;white-space:pre-wrap">${escapeHtml(project)}</p>`,
    });
  } catch (error) {
    console.error('Contact email failed', error);
    return respond(
      request,
      502,
      'We could not send that just now. Please email us directly.',
      '/contact?error=1',
    );
  }

  return respond(request, 200, 'Thanks, your enquiry is on its way.', '/thank-you');
}

/**
 * Someone landing on the endpoint directly belongs on the page itself.
 */
function onGet(request: Request): Response {
  return new Response(null, {
    status: 303,
    headers: { location: new URL('/contact', request.url).toString(), allow: 'POST' },
  });
}

export function handleContact(request: Request, env: Env): Promise<Response> | Response {
  if (request.method === 'POST') return onPost(request, env);
  if (request.method === 'GET') return onGet(request);
  return new Response(null, { status: 405, headers: { allow: 'GET, POST' } });
}
