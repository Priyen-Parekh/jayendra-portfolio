/**
 * Step-by-step inquiry forms (hiring brief, career inquiry, contact).
 *
 * Nothing typed into these forms leaves the browser or is saved: values live
 * only in the page until the visitor opens the prepared email in their own
 * email application, or copies it. Reloading the page clears everything.
 */
import { reportInquiry } from './ads';
import { copyText, toast } from './clipboard';
import {
  type Draft,
  address,
  careerDraft,
  clean,
  generalDraft,
  hiringDraft,
  isTooLong,
  openDraft,
  plainText,
} from './email';

const builders: Record<string, (d: Record<string, string>) => Draft> = {
  hiring: hiringDraft,
  career: careerDraft,
  general: generalDraft,
};

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const READY_MESSAGE =
  'Your email draft is ready. Please review it in your email application, attach any relevant documents, and send it to our team.';

function labelFor(field: Field): string {
  if (field.dataset.label) return field.dataset.label;
  const label = field.id ? document.querySelector(`label[for="${CSS.escape(field.id)}"]`) : null;
  const text = label?.querySelector('.label-text')?.textContent ?? label?.textContent ?? field.name;
  return text.replace(/\(optional\)/i, '').trim();
}

function errorEl(field: Field): HTMLElement | null {
  const key = field.type === 'radio' ? field.name : field.id;
  return document.getElementById(`${key}-error`);
}

function normalizeUrl(field: HTMLInputElement) {
  const value = field.value.trim();
  if (value && !/^https?:\/\//i.test(value) && /^[\w-]+(\.[\w-]+)+/.test(value)) {
    field.value = `https://${value}`;
  }
}

function messageFor(field: Field): string {
  const v = field.validity;
  const label = labelFor(field).toLowerCase();
  if (v.valueMissing) {
    if (field.dataset.msgRequired) return field.dataset.msgRequired;
    return field instanceof HTMLSelectElement || field.type === 'radio' ? `Choose ${label}.` : `Enter ${label}.`;
  }
  if (v.typeMismatch && field.type === 'email') return 'Enter a valid email address, such as name@company.com.';
  if (v.typeMismatch && field.type === 'url') return 'Enter a full web address, such as https://www.example.com.';
  if (v.patternMismatch) return field.dataset.msgPattern ?? `Check the format of ${label}.`;
  if (v.rangeUnderflow || v.rangeOverflow) {
    const f = field as HTMLInputElement;
    if (f.type === 'date') return 'Choose a date from today onwards.';
    return `Enter a number between ${f.min} and ${f.max}.`;
  }
  if (v.tooLong) return `Keep this under ${(field as HTMLInputElement).maxLength} characters.`;
  return field.validationMessage || `Check ${label}.`;
}

function validateField(field: Field): boolean {
  if (field instanceof HTMLInputElement && field.type === 'url') normalizeUrl(field);
  if (field instanceof HTMLInputElement && field.type === 'email') {
    field.value = field.value.trim();
    // Browsers accept "name@company"; require a domain with a dot as well.
    if (field.value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(field.value)) field.setCustomValidity('invalid');
    else field.setCustomValidity('');
  }
  const ok = field.checkValidity();
  const message = ok ? '' : field.validity.customError ? 'Enter a valid email address, such as name@company.com.' : messageFor(field);
  const group = field.type === 'radio' ? Array.from(document.getElementsByName(field.name)) as Field[] : [field];
  group.forEach((f) => f.setAttribute('aria-invalid', String(!ok)));
  const err = errorEl(field);
  if (err) err.textContent = message;
  return ok;
}

function fieldsIn(scope: Element): Field[] {
  return Array.from(scope.querySelectorAll<Field>('input[name], select[name], textarea[name]')).filter(
    (f) => !f.disabled && !f.closest('[data-show-if][hidden]'),
  );
}

function valueOf(form: HTMLFormElement, field: Field): string {
  if (field.type === 'radio') {
    const checked = form.querySelector<HTMLInputElement>(`input[name="${CSS.escape(field.name)}"]:checked`);
    return checked ? clean(checked.dataset.display ?? checked.value) : '';
  }
  if (field instanceof HTMLSelectElement) {
    return field.value ? clean(field.selectedOptions[0]?.textContent ?? field.value) : '';
  }
  if (field instanceof HTMLInputElement && field.type === 'date' && field.value) {
    const [y, m, d] = field.value.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  const multiline = field instanceof HTMLTextAreaElement;
  return clean(field.value, { multiline, max: multiline ? 1500 : 200 });
}

function collect(form: HTMLFormElement): Record<string, string> {
  const data: Record<string, string> = {};
  fieldsIn(form).forEach((f) => {
    if (!(f.name in data) || data[f.name] === '') data[f.name] = valueOf(form, f);
  });
  // Raw radio values are needed for routing (e.g. audience = employer).
  form.querySelectorAll<HTMLInputElement>('input[type="radio"]:checked').forEach((r) => {
    if (r.dataset.raw !== undefined) data[r.name] = r.value;
  });
  return data;
}

function initForm(form: HTMLFormElement) {
  const kind = form.dataset.inquiry ?? '';
  const build = builders[kind];
  if (!build) return;

  const steps = Array.from(form.querySelectorAll<HTMLElement>('[data-step]'));
  const stepper = Array.from(form.querySelectorAll<HTMLElement>('[data-stepper-item]'));
  const alertBox = form.querySelector<HTMLElement>('[data-form-alert]');
  const review = form.querySelector<HTMLElement>('[data-review]');
  const summary = form.querySelector<HTMLElement>('[data-summary]');
  const preview = form.querySelector<HTMLElement>('[data-preview]');
  const result = form.querySelector<HTMLElement>('[data-result]');
  const longNotice = form.querySelector<HTMLElement>('[data-long-notice]');
  const openBtn = form.querySelector<HTMLButtonElement>('[data-open]');
  const openLabel = openBtn?.querySelector<HTMLElement>('[data-open-label]');
  const defaultOpenLabel = openLabel?.textContent ?? '';
  let current = 0;
  let draft: Draft | null = null;
  const touched = new WeakSet<Field>();

  form.classList.add('is-enhanced');

  const showAlert = (msg: string) => {
    if (!alertBox) return;
    alertBox.textContent = msg;
    alertBox.hidden = !msg;
  };

  const goTo = (index: number, focus = true) => {
    current = Math.max(0, Math.min(index, steps.length - 1));
    steps.forEach((s, i) => (s.hidden = i !== current));
    stepper.forEach((s, i) => {
      s.toggleAttribute('data-done', i < current);
      if (i === current) s.setAttribute('aria-current', 'step');
      else s.removeAttribute('aria-current');
    });
    showAlert('');
    if (steps[current] === review) renderReview();
    if (focus) {
      const heading = steps[current].querySelector<HTMLElement>('[data-step-heading]');
      heading?.focus({ preventScroll: true });
      const top = form.getBoundingClientRect().top + window.scrollY - 110;
      if (form.getBoundingClientRect().top < 80) window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  const validateStep = (index: number): boolean => {
    const fields = fieldsIn(steps[index]);
    let firstInvalid: Field | null = null;
    const seenRadios = new Set<string>();
    fields.forEach((f) => {
      if (f.type === 'radio') {
        if (seenRadios.has(f.name)) return;
        seenRadios.add(f.name);
      }
      touched.add(f);
      if (!validateField(f) && !firstInvalid) firstInvalid = f;
    });
    if (firstInvalid) {
      const count = fields.filter((f) => f.getAttribute('aria-invalid') === 'true' && (f.type !== 'radio' || f === fields.find((x) => x.name === f.name))).length;
      showAlert(count > 1 ? `Please check the ${count} highlighted fields.` : 'Please check the highlighted field.');
      (firstInvalid as Field).focus();
      return false;
    }
    return true;
  };

  function renderReview() {
    const data = collect(form);
    draft = build(data);
    if (summary) {
      summary.replaceChildren();
      steps.forEach((step, i) => {
        if (step === review) return;
        const fields = fieldsIn(step);
        if (!fields.length) return;
        const section = document.createElement('div');
        section.className = 'summary-section';
        const head = document.createElement('div');
        head.className = 'summary-head';
        const h = document.createElement('h4');
        h.textContent = step.dataset.title ?? `Step ${i + 1}`;
        const edit = document.createElement('button');
        edit.type = 'button';
        edit.className = 'summary-edit';
        edit.textContent = 'Edit';
        edit.setAttribute('aria-label', `Edit ${h.textContent}`);
        edit.addEventListener('click', () => goTo(i));
        head.append(h, edit);
        const dl = document.createElement('dl');
        const seen = new Set<string>();
        fields.forEach((f) => {
          if (seen.has(f.name)) return;
          seen.add(f.name);
          const dt = document.createElement('dt');
          dt.textContent = labelFor(f);
          const dd = document.createElement('dd');
          const val = valueOf(form, f);
          dd.textContent = val || 'Not specified';
          if (!val) dd.className = 'is-empty';
          dl.append(dt, dd);
        });
        section.append(head, dl);
        summary.append(section);
      });
    }
    if (preview && draft) preview.textContent = plainText(draft);
    const long = draft ? isTooLong(draft) : false;
    if (longNotice) longNotice.hidden = !long;
    if (openLabel) openLabel.textContent = long ? 'Copy and open email' : defaultOpenLabel;
    if (result) result.hidden = true;
  }

  form.addEventListener('click', async (e) => {
    const target = e.target as HTMLElement;
    if (target.closest('[data-next]')) {
      if (validateStep(current)) goTo(current + 1);
      return;
    }
    if (target.closest('[data-back]')) {
      goTo(current - 1);
      return;
    }
    if (target.closest('[data-open]') && draft) {
      reportInquiry(draft.to);
      const long = isTooLong(draft);
      if (long) {
        const ok = await copyText(draft.body);
        openDraft(draft, { bodyOverride: '[Paste the inquiry you copied from northbridge.fit here, then attach any documents.]' });
        if (result) {
          result.textContent = ok
            ? `We copied your full inquiry to the clipboard. In the new email to ${address(draft.to)}, paste it into the message, attach any relevant documents, and send it to our team.`
            : `Your email application should open now. Copying failed, so use Copy email content below and paste it into the message to ${address(draft.to)}.`;
          result.hidden = false;
        }
      } else {
        openDraft(draft);
        if (result) {
          result.textContent = READY_MESSAGE;
          result.hidden = false;
        }
      }
      return;
    }
    if (target.closest('[data-copy-draft]') && draft) {
      const ok = await copyText(plainText(draft));
      if (ok) reportInquiry(draft.to);
      toast(ok ? 'Email content copied. Paste it into a new email to send it.' : 'Copying is not available here. Select the text in the preview and copy it manually.', 4500);
      const details = form.querySelector<HTMLDetailsElement>('[data-preview-wrap]');
      if (!ok && details) details.open = true;
    }
  });

  // Enter key in a text field moves to the next step instead of submitting.
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (steps[current] !== review && validateStep(current)) goTo(current + 1);
  });

  form.addEventListener('focusout', (e) => {
    const f = e.target as Field;
    if (!f.name || !(f.value ?? '').length) return;
    touched.add(f);
    validateField(f);
  });
  form.addEventListener('input', (e) => {
    const f = e.target as Field;
    if (touched.has(f) && f.getAttribute('aria-invalid') === 'true') validateField(f);
  });
  form.addEventListener('change', (e) => {
    const f = e.target as Field;
    if (f.type === 'radio') validateField(f);
    updateConditionals();
  });

  // Fields that only appear for one answer, e.g. organization for employers.
  function updateConditionals() {
    form.querySelectorAll<HTMLElement>('[data-show-if]').forEach((el) => {
      const [name, value] = (el.dataset.showIf ?? '').split('=');
      const checked = form.querySelector<HTMLInputElement>(`input[name="${CSS.escape(name)}"]:checked`);
      el.hidden = checked?.value !== value;
    });
    form.querySelectorAll<HTMLElement>('[data-text-if]').forEach((el) => {
      const [name, value] = (el.dataset.textIf ?? '').split('=');
      const checked = form.querySelector<HTMLInputElement>(`input[name="${CSS.escape(name)}"]:checked`);
      if (el.dataset.textDefault === undefined) el.dataset.textDefault = el.textContent ?? '';
      if (!checked) el.textContent = el.dataset.textDefault;
      else el.textContent = (checked.value === value ? el.dataset.textOn : el.dataset.textOff) ?? el.dataset.textDefault;
    });
  }

  // Optional prefill from the hiring approach guide (non-personal answers only).
  const params = new URLSearchParams(window.location.search);
  ['employmentType', 'urgency', 'experience', 'vacancies', 'industry', 'jobTitle'].forEach((key) => {
    const value = params.get(key);
    const el = form.elements.namedItem(key);
    if (!value || !el) return;
    if (el instanceof HTMLSelectElement && Array.from(el.options).some((o) => o.value === value)) el.value = value;
    if (el instanceof HTMLInputElement && el.type === 'number' && /^\d{1,3}$/.test(value)) el.value = value;
    if (el instanceof HTMLInputElement && el.type === 'text' && !el.value) el.value = clean(value, { max: 120 });
  });
  const preset = params.get('audience');
  if (preset) {
    const radio = form.querySelector<HTMLInputElement>(`input[name="audience"][value="${CSS.escape(preset)}"]`);
    if (radio) radio.checked = true;
  }

  // Minimum date for date fields is today.
  form.querySelectorAll<HTMLInputElement>('input[type="date"][data-min-today]').forEach((d) => {
    const now = new Date();
    d.min = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  });

  updateConditionals();
  goTo(0, false);
}

document.querySelectorAll<HTMLFormElement>('form[data-inquiry]').forEach(initForm);
