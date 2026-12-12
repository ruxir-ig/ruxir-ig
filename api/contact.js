export default async function contact(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'POST') return res.status(405).end();
  const { TURNSTILE_SECRET_KEY: secret, CONTACT_EMAIL: email } = process.env;
  if (!secret || !email) return res.status(503).end();

  const token = req.body?.token;
  if (typeof token !== 'string' || !token || token.length > 2048) {
    return res.status(400).end();
  }
  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return res.status(503).end();
    const result = await response.json();
    if (result.success !== true || result.action !== 'contact' ||
        !['www.ruchir.dev', 'ruchir.dev'].includes(result.hostname)) {
      return res.status(403).end();
    }
    return res.status(200).json({ email });
  } catch {
    return res.status(503).end();
  }
}
