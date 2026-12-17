/**
 * Service recommendation tool. Runs entirely in the browser; nothing is
 * stored or sent. Suggestions only ever name services that are published
 * in services.json (passed in through data-services).
 */
import { reportInquiry } from './ads';
import { copyText } from './clipboard';
import { isTooLong, mailtoUrl, openDraft, plainText, recommendationDraft, address } from './email';

type Service = { slug: string; name: string; summary: string };

const READY =
  'Your email draft is ready. Please review it in your email application, attach any relevant documents, and send it to our team.';

function init(form: HTMLFormElement) {
  const catalog: Service[] = JSON.parse(form.dataset.services ?? '[]');
  const root = form.parentElement!;
  const result = root.querySelector<HTMLElement>('[data-rec-result]')!;
  const errorBox = form.querySelector<HTMLElement>('[data-rec-error]')!;
  const status = root.querySelector<HTMLElement>('[data-rec-status]')!;
  const has = (slug: string) => catalog.find((s) => s.slug === slug);

  const radio = (name: string) => form.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`);
  const text = (name: string) => (form.elements.namedItem(name) as HTMLInputElement | null)?.value.trim() ?? '';

  let lastDraft: ReturnType<typeof recommendationDraft> | null = null;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const names = ['rec-count', 'rec-role', 'rec-help', 'rec-urgency'];
    const missing = names.filter((n) => !radio(n));
    form.querySelectorAll<HTMLElement>('.choice-group .error').forEach((el) => (el.textContent = ''));
    if (missing.length) {
      for (const n of missing) {
        const err = document.getElementById(`${n}-error`);
        if (err) err.textContent = 'Choose one option.';
      }
      errorBox.textContent = `Answer all four questions to see a suggestion (${missing.length} left).`;
      errorBox.hidden = false;
      form.querySelector<HTMLInputElement>(`input[name="${missing[0]}"]`)?.focus();
      return;
    }
    errorBox.hidden = true;

    const count = radio('rec-count')!.value;
    const role = radio('rec-role')!.value;
    const help = radio('rec-help')!.value;
    const urgency = radio('rec-urgency')!.value;

    // Pick a primary service, falling back to published ones only.
    let primary: Service | undefined;
    if (help === 'support') primary = has('recruitment-process-support');
    else if (role === 'senior') primary = has('executive-search') ?? has('permanent-recruitment');
    else if (count === '6+') primary = has('volume-hiring') ?? has('permanent-recruitment');
    else if (role === 'specialist') primary = has('specialized-hiring');
    primary ??= has('permanent-recruitment') ?? catalog[0];
    if (!primary) return;

    const steps: string[] = [];
    if (help === 'support') {
      steps.push('Agree which stages we take on, such as sourcing, first-round screening or interview scheduling, and which stay with your team.');
      steps.push('Work inside your existing process and report progress in the format your team already uses.');
    } else {
      steps.push('Start with a short call to build a written brief: responsibilities, must-have experience, deal-breakers and budget.');
      steps.push(role === 'specialist'
        ? 'Search for people with the specific domain or technical exposure the role depends on, and test for it in screening.'
        : role === 'senior'
          ? 'Run a discreet, targeted search and approach people directly, keeping the search confidential where needed.'
          : 'Search professional networks and approach suitable people, including those not actively applying.');
      steps.push('Share a short list of screened profiles, each with a note on why they match the brief.');
    }
    if (count !== '1') steps.push(count === '6+'
      ? 'Agree a consistent screening standard and a weekly interview rhythm so several positions can move in parallel.'
      : 'Plan the openings together so similar roles share one brief and one interview schedule.');
    if (urgency === 'Immediate') steps.push('Prioritize candidates who can join quickly, and agree interview slots in advance to avoid delays.');
    if (urgency === 'Flexible') steps.push('Use the extra time to look more widely, including people who are not actively looking.');
    steps.push('Coordinate interviews and feedback through to offer and joining.');

    const secondary: string[] = [];
    if (help === 'full' && role === 'specialist' && primary.slug !== 'specialized-hiring' && has('specialized-hiring')) secondary.push('Specialized Hiring');
    if (count === '6+' && primary.slug !== 'recruitment-process-support' && has('recruitment-process-support')) secondary.push('Recruitment Process Support');

    root.querySelector('[data-rec-name]')!.textContent = primary.name;
    root.querySelector('[data-rec-summary]')!.textContent =
      primary.summary + (secondary.length ? ` It can be combined with ${secondary.join(' and ')}.` : '');
    root.querySelector<HTMLAnchorElement>('[data-rec-link]')!.href = `/services/${primary.slug}`;
    root.querySelector('[data-rec-link]')!.textContent = `About ${primary.name.toLowerCase()}`;
    const list = root.querySelector<HTMLUListElement>('[data-rec-steps]')!;
    list.replaceChildren(...steps.map((s) => Object.assign(document.createElement('li'), { textContent: s })));

    const positions = count === '1' ? '1' : count === '2-5' ? '2 to 5' : '6 or more';
    const brief = new URL('/hire-talent', location.origin);
    brief.searchParams.set('urgency', urgency);
    if (count === '1') brief.searchParams.set('vacancies', '1');
    if (text('rec-role-title')) brief.searchParams.set('jobTitle', text('rec-role-title'));
    root.querySelector<HTMLAnchorElement>('[data-rec-brief]')!.href = brief.pathname + brief.search + '#brief';

    const roleLabel = radio('rec-role')!.dataset.display ?? '';
    lastDraft = recommendationDraft(
      {
        companyName: text('rec-company'),
        roleTitle: text('rec-role-title'),
        positions,
        experienceLevel: roleLabel,
        urgency: radio('rec-urgency')!.dataset.display ?? urgency,
        employmentType: '',
      },
      [`Suggested service: ${primary.name}${secondary.length ? ` (with ${secondary.join(', ')})` : ''}`, ...steps],
    );

    status.textContent = '';
    result.hidden = false;
    result.focus();
    result.scrollIntoView({ block: 'nearest' });
  });

  root.querySelector('[data-rec-email]')?.addEventListener('click', async () => {
    if (!lastDraft) return;
    reportInquiry(lastDraft.to);
    if (isTooLong(lastDraft)) {
      const ok = await copyText(lastDraft.body);
      openDraft(lastDraft, { bodyOverride: '[Paste the requirements you copied from northbridge.fit here.]' });
      status.textContent = ok
        ? `We copied your requirements to the clipboard. Paste them into the new email to ${address('client')} and send it.`
        : `Your email application should open now. Use Copy Email Content and paste it into the message to ${address('client')}.`;
    } else {
      window.location.href = mailtoUrl(lastDraft);
      status.textContent = READY;
    }
  });

  root.querySelector('[data-rec-copy]')?.addEventListener('click', async () => {
    if (!lastDraft) return;
    const ok = await copyText(plainText(lastDraft));
    if (ok) reportInquiry(lastDraft.to);
    status.textContent = ok
      ? `Email content copied. Paste it into a new email to ${address('client')}.`
      : `Copying is not available in this browser. Email ${address('client')} directly with your requirements.`;
  });

  root.querySelector('[data-rec-reset]')?.addEventListener('click', () => {
    result.hidden = true;
    form.querySelector<HTMLInputElement>('input')?.focus();
  });
}

document.querySelectorAll<HTMLFormElement>('form[data-recommender]').forEach(init);
