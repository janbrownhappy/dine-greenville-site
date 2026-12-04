// Progressive enhancement for forms with [data-form]. Without JavaScript they post normally
// to the provider. With it, they submit in place and show a success or error message.
// Spam protection: a hidden honeypot field and a minimum fill time, on top of the provider's own filtering.
import { track } from './analytics';

const MIN_MS = 3000;

for (const form of document.querySelectorAll<HTMLFormElement>('form[data-form]')) {
  const started = Date.now();
  const status = form.querySelector<HTMLElement>('[data-status]');
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const show = (kind: 'ok' | 'error' | 'busy', text: string) => {
    if (!status) return;
    status.dataset.kind = kind;
    status.textContent = text;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const data = new FormData(form);
    const bot = String(data.get('website_url') ?? '') !== '' || Date.now() - started < MIN_MS;
    const okText = form.dataset.success ?? 'Thank you. We received it.';
    if (bot) { show('ok', okText); form.reset(); return; }   // quietly drop

    data.delete('website_url');
    button?.setAttribute('disabled', '');
    show('busy', 'Sending…');
    try {
      if (form.dataset.mode === 'no-cors') {
        // The provider (Jotform) does not let the page read its reply. A network failure
        // still throws; otherwise the submission was delivered.
        await fetch(form.action, { method: 'POST', body: data, mode: 'no-cors' });
      } else {
        const res = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(String(res.status));
      }
      show('ok', okText);
      form.reset();
      track(form.dataset.form === 'newsletter' ? 'Newsletter signup' : 'Advertiser inquiry');
    } catch {
      show('error', form.dataset.error ?? 'Sorry, that did not go through. Please try again, or email info@dine-greenville.info.');
    } finally {
      button?.removeAttribute('disabled');
    }
  });
}
