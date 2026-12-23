import { verifyVisitor } from './verify';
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
  const resume = document.querySelector<HTMLAnchorElement>('[data-resume]')!;
  let compose = false;
  let failed = false;
  const startVerification = verifyVisitor(challenge, () => {
    failed = false;
    status.textContent = 'Verifying…';
    resume.setAttribute('aria-busy', 'true');
  }, address => {
    email = address;
    link.href = 'mailto:' + email;
    link.textContent = email;
    reveal.hidden = true;
    details.hidden = false;
    hello.textContent = 'Say hello';
    resume.href = '/resume';
    resume.removeAttribute('aria-busy');
    if (compose) link.click();
    compose = false;
  }, () => {
    failed = true;
    status.textContent = 'Email unavailable';
    hello.textContent = 'Say hello';
    resume.removeAttribute('aria-busy');
    if (compose) toast!.show('Check failed. Retry');
    compose = false;
  });

  resume.addEventListener('keydown', event => {
    if (!resume.hasAttribute('href') && event.key === 'Enter') resume.click();
  });
  resume.addEventListener('click', () => {
    if (email) return;
    window.open('/resume', '_blank', 'noopener,noreferrer');
    if (failed) startVerification();
  });

  hello.addEventListener('click', () => {
    if (email) return link.click();
    compose = true;
    hello.textContent = 'Still verifying…';
    if (failed) startVerification();
  });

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
