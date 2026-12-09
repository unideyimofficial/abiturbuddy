/**
 * Client-side handling for all forms marked with [data-ab-form]:
 * validation with inline, accessible error messages, honeypot check,
 * and sending to FORM_ENDPOINT via fetch. Error texts come from the
 * form's data-msg-* attributes (filled from src/content/<lang>.json).
 */

type Control = HTMLInputElement | HTMLSelectElement;

const checks: Record<string, (v: string) => boolean> = {
  phone: (v) => /^\+?[0-9 ()/-]{6,25}$/.test(v) && v.replace(/\D/g, '').length >= 6,
  abiYear: (v) => {
    const y = Number(v);
    return /^\d{4}$/.test(v) && y >= 1990 && y <= new Date().getFullYear();
  },
  abiGrade: (v) => {
    if (!/^[1-4]([.,]\d)?$/.test(v)) return false;
    const n = Number(v.replace(',', '.'));
    return n >= 1 && n <= 4;
  },
};

function msg(form: HTMLFormElement, key: string): string {
  return form.dataset[`msg${key[0].toUpperCase()}${key.slice(1)}`] ?? form.dataset.msgRequired ?? '';
}

function errorFor(form: HTMLFormElement, el: Control): string {
  const v = el.value.trim();
  if (el instanceof HTMLInputElement && el.type === 'checkbox') {
    return el.required && !el.checked ? msg(form, 'consent') : '';
  }
  if (el instanceof HTMLInputElement && el.type === 'radio') {
    const group = form.querySelectorAll<HTMLInputElement>(`input[name="${el.name}"]`);
    return el.required && ![...group].some((r) => r.checked) ? msg(form, 'required') : '';
  }
  if (el.required && !v) return msg(form, 'required');
  if (!v) return '';
  if (el instanceof HTMLInputElement && el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
    return msg(form, 'email');
  }
  const check = el.dataset.validate;
  if (check && checks[check] && !checks[check](v)) return msg(form, check);
  return '';
}

function setError(el: Control, text: string) {
  const field = el.closest('[data-field]');
  const out = field?.querySelector<HTMLElement>('.error');
  const targets =
    el instanceof HTMLInputElement && el.type === 'radio'
      ? [...(field?.querySelectorAll<HTMLInputElement>('input[type="radio"]') ?? [])]
      : [el];
  targets.forEach((t) => (text ? t.setAttribute('aria-invalid', 'true') : t.removeAttribute('aria-invalid')));
  field?.classList.toggle('has-error', Boolean(text));
  if (out) out.textContent = text;
}

function controls(form: HTMLFormElement): Control[] {
  const seenRadio = new Set<string>();
  return [...form.querySelectorAll<Control>('input:not([type=hidden]):not([name=website]), select')].filter((el) => {
    if (el instanceof HTMLInputElement && el.type === 'radio') {
      if (seenRadio.has(el.name)) return false;
      seenRadio.add(el.name);
    }
    return true;
  });
}

function validate(form: HTMLFormElement): Control | null {
  let firstInvalid: Control | null = null;
  for (const el of controls(form)) {
    const text = errorFor(form, el);
    setError(el, text);
    if (text && !firstInvalid) firstInvalid = el;
  }
  return firstInvalid;
}

function showSuccess(form: HTMLFormElement, devNote?: string) {
  const wrap = form.closest('[data-form-wrap]');
  const success = wrap?.querySelector<HTMLElement>('[data-success]');
  if (!success) return;
  if (devNote) {
    const note = success.querySelector<HTMLElement>('[data-dev-note]');
    if (note) {
      note.textContent = devNote;
      note.hidden = false;
    }
  }
  form.hidden = true;
  success.hidden = false;
  success.focus();
  success.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

export function initForms() {
  document.querySelectorAll<HTMLFormElement>('form[data-ab-form]').forEach((form) => {
    if (form.dataset.ready) return;
    form.dataset.ready = '1';
    const summary = form.querySelector<HTMLElement>('[data-summary]');
    const button = form.querySelector<HTMLButtonElement>('button[type=submit]');
    let attempted = false;

    const revalidate = (e: Event) => {
      if (!attempted) return;
      const el = e.target as Control;
      if (!el.matches('input, select') || el.name === 'website') return;
      setError(el, errorFor(form, el));
    };
    form.addEventListener('input', revalidate);
    form.addEventListener('change', revalidate);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      attempted = true;
      if (summary) summary.hidden = true;

      const invalid = validate(form);
      if (invalid) {
        if (summary) {
          summary.textContent = msg(form, 'summary');
          summary.hidden = false;
        }
        invalid.focus();
        return;
      }

      // Honeypot filled: pretend success, send nothing.
      const hp = form.querySelector<HTMLInputElement>('input[name=website]');
      if (hp?.value) return showSuccess(form);

      const endpoint = form.dataset.endpoint;
      if (!endpoint) {
        console.warn('[AbiturBuddy] FORM_ENDPOINT is not set. Data:', Object.fromEntries(new FormData(form)));
        return showSuccess(form, form.dataset.notConfigured);
      }

      const label = button?.textContent ?? '';
      if (button) {
        button.disabled = true;
        button.textContent = form.dataset.sending ?? label;
      }
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' },
        });
        if (!res.ok) throw new Error(String(res.status));
        showSuccess(form);
      } catch {
        if (summary) {
          summary.textContent = msg(form, 'send');
          summary.hidden = false;
        }
      } finally {
        if (button) {
          button.disabled = false;
          button.textContent = label;
        }
      }
    });
  });
}
