import { applySakugaPalette } from './sakuga-theme';

/** Wire the Sakuga controls used on the homepage. Runs after the plain
 *  component scripts have defined the custom elements. */
export function bootSakugaHome(): void {
  applySakugaPalette('ink');

  const ctaLink = document.querySelector<HTMLAnchorElement>('[data-hero-cta]');
  const ctaBtn = ctaLink?.querySelector<HTMLElement & { impact?: () => void }>('sakuga-button');
  if (ctaLink && ctaBtn) {
    // The host is aria-hidden and pointer-events:none, so the anchor is the
    // only control — play the impact frame for pointer and keyboard alike.
    ctaLink.addEventListener('click', () => ctaBtn.impact?.());
  }

  const copyBtn = document.querySelector<HTMLElement>('[data-copy-email]');
  const toast = document.querySelector<HTMLElement & { show: (text: string) => void }>(
    '[data-copy-toast]',
  );
  if (!copyBtn || !toast) return;

  const notify = (ok: boolean) => {
    // The toast has a fixed 236px width and ellipsises long messages, so the
    // failure text has to be short. Give it longer to read than a success.
    toast.setAttribute('duration', ok ? '2600' : '5000');
    toast.show(ok ? 'Email copied!' : 'Copy failed');
  };

  copyBtn.addEventListener('click', async () => {
    const email = copyBtn.dataset.email;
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
