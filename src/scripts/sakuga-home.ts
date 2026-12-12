import { applySakugaPalette } from './sakuga-theme';

/** Wire the Sakuga controls used on the homepage. Runs after the plain
 *  component scripts have defined the custom elements. */
export function bootSakugaHome(): void {
  applySakugaPalette('ink');

  const challenge = document.querySelector<HTMLElement>('[data-challenge]')!;
  const details = document.querySelector<HTMLElement>('[data-email-details]')!;
  const link = details.querySelector<HTMLAnchorElement>('[data-email-link]')!;
  const reveal = document.querySelector<HTMLElement>('[data-reveal-email]')!;
  const hello = document.querySelector<HTMLElement>('[data-hero-cta]')!;
  let email = '';
  const copyBtn = document.querySelector<HTMLElement>('[data-copy-email]');
  const toast = document.querySelector<HTMLElement & { show: (text: string) => void }>(
    '[data-copy-toast]',
  );
  if (!copyBtn || !toast) return;

  const status = reveal.querySelector<HTMLElement>('[data-email-status]')!;
  let compose = false;
  let failed = false;
  let timer: number;
  let widget: string | undefined;
  let attempt = 0;

  function stopVerification() {
    attempt++;
    clearTimeout(timer);
    if (widget !== undefined) window.turnstile?.remove(widget);
    widget = undefined;
  }

  function startVerification() {
    stopVerification();
    const current = attempt;
    failed = false;
    status.textContent = 'Verifying…';
    const fail = () => {
      if (attempt !== current) return;
      stopVerification();
      failed = true;
      status.textContent = 'Email unavailable';
      hello.textContent = 'Say hello';
      if (compose) toast!.show('Verification failed. Retry.');
      compose = false;
      timer = window.setTimeout(startVerification, 30000);
    };
    if (!challenge.dataset.key) return fail();
    timer = window.setTimeout(fail, 30000);
    if (!window.turnstile) {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.onload = () => { if (current === attempt) startVerification(); };
      script.onerror = fail;
      document.head.append(script);
      return;
    }
    widget = window.turnstile.render(challenge, {
      sitekey: challenge.dataset.key, action: 'contact',
      'error-callback': fail,
      callback: async (token: string) => {
        try {
          const response = await fetch('/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token }),
            signal: AbortSignal.timeout(15000),
          });
          if (!response.ok) return fail();
          const data = await response.json();
          if (current !== attempt) return;
          if (typeof data.email !== 'string' || !data.email) return fail();
          stopVerification();
          email = data.email;
          link.href = 'mailto:' + email;
          link.textContent = email;
          reveal.hidden = true;
          details.hidden = false;
          hello.textContent = 'Say hello';
          if (compose) link.click();
          compose = false;
        } catch { fail(); }
      },
    });
  }

  hello.addEventListener('click', () => {
    if (email) return link.click();
    compose = true;
    hello.textContent = 'Still verifying…';
    if (failed) startVerification();
  });
  startVerification();

  const notify = (ok: boolean) => {
    // The toast has a fixed 236px width and ellipsises long messages, so the
    // failure text has to be short. Give it longer to read than a success.
    toast.setAttribute('duration', ok ? '2600' : '5000');
    toast.show(ok ? 'Email copied!' : 'Copy failed');
  };

  copyBtn.addEventListener('click', async () => {
    if (!email) return;

    try {
      await navigator.clipboard.writeText(email);
      notify(true);
    } catch {
      notify(copyFallback(email));
    }
  });
}

/** Clipboard access needs a secure context and permission. Fall back to a
 *  hidden, selected textarea for browsers (or embeds) that deny it. */
function copyFallback(text: string): boolean {
  const previous = document.activeElement as HTMLElement | null;
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.setAttribute('aria-hidden', 'true');
  area.tabIndex = -1;
  area.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
  document.body.append(area);
  area.select();
  area.setSelectionRange(0, text.length); // required on iOS Safari
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  }
  area.remove();
  previous?.focus();
  return copied;
}

declare global {
  interface Window {
    turnstile?: {
      render(container: HTMLElement, options: Record<string, unknown>): string;
      remove(id: string): void;
    };
  }
}
