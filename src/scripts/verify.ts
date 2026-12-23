export function verifyVisitor(challenge: HTMLElement, onStart: () => void,
  onVerified: (email: string) => void, onFailure: () => void) {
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
    onStart();
    const fail = () => {
      if (attempt !== current) return;
      stopVerification();
      onFailure();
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
          onVerified(data.email);
        } catch { fail(); }
      },
    });
  }

  startVerification();
  return startVerification;
}

declare global {
  interface Window {
    turnstile?: {
      render(container: HTMLElement, options: Record<string, unknown>): string;
      remove(id: string): void;
    };
  }
}
