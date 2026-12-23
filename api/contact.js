import { readFile } from 'node:fs/promises';

import { createHmac, timingSafeEqual } from 'node:crypto';

const cookie = '__Host-resume';
const lifetime = 600;
function sign(secret, expiry) {
  return createHmac('sha256', secret).update('resume:' + expiry).digest('hex');
}

async function openResume(req, res, secret) {
  const value = req.headers.cookie?.split(/; */).find(part => part.startsWith(cookie + '='))?.slice(cookie.length + 1);
  const match = value?.match(/^(\d+)\.([a-f0-9]{64})$/);
  if (!match || Number(match[1]) <= Date.now() ||
      !timingSafeEqual(Buffer.from(match[2]), Buffer.from(sign(secret, match[1])))) {
    res.setHeader('Location', '/resume-check/');
    return res.status(303).end();
  }
  const pdf = await readFile('resume/verified.pdf');
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'inline; filename="Ruchir-Kalokhe.pdf"');
  return res.status(200).end(pdf);
}

export default async function contact(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  const { TURNSTILE_SECRET_KEY: secret, CONTACT_EMAIL: email } = process.env;
  if (!secret || !email) return res.status(503).end();

  if (req.method === 'GET' && req.query?.resume === '1') return openResume(req, res, secret);
  if (req.method !== 'POST') return res.status(405).end();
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
    const hosts = process.env.VERCEL_ENV === 'preview'
      ? [process.env.TURNSTILE_PREVIEW_HOST].filter(Boolean)
      : ['www.ruchir.dev', 'ruchir.dev'];
    if (result.success !== true || result.action !== 'contact' ||
        !hosts.includes(result.hostname)) {
      return res.status(403).end();
    }
    const expires = Date.now() + lifetime * 1000;
    res.setHeader('Set-Cookie', `${cookie}=${expires}.${sign(secret, expires)}; Path=/; Max-Age=${lifetime}; Secure; HttpOnly; SameSite=Lax`);
    return res.status(200).json({ email });
  } catch {
    return res.status(503).end();
  }
}
