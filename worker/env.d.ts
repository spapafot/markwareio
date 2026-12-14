declare namespace Cloudflare {
  interface Env {
    /** Present after `send_email` is added to wrangler.jsonc. */
    EMAIL?: SendEmail;
    /**
     * Required: the contact form rejects every submission without it.
     * Set with `wrangler secret put TURNSTILE_SECRET_KEY`.
     */
    TURNSTILE_SECRET_KEY?: string;
  }
}

interface Env {
  EMAIL?: SendEmail;
  TURNSTILE_SECRET_KEY?: string;
}
