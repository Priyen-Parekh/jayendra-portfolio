/**
 * FAQ finder. Filters the predefined questions and answers on the page as
 * the visitor types. It does not generate answers and sends nothing anywhere.
 */
const SYNONYMS: Record<string, string[]> = {
  cv: ['resume'],
  resume: ['cv', 'profile'],
  fee: ['fees', 'charge', 'cost', 'pay'],
  fees: ['fee', 'charge', 'cost'],
  cost: ['fee', 'fees', 'charge'],
  job: ['role', 'opportunity', 'vacancy', 'opening'],
  jobs: ['role', 'opportunities', 'vacancies', 'openings'],
  vacancy: ['opening', 'role', 'job'],
  hire: ['hiring', 'recruit', 'requirement'],
  hiring: ['hire', 'recruit', 'requirement'],
  fresher: ['fresh', 'graduate', 'graduates'],
  freshers: ['fresh', 'graduate', 'graduates'],
  secret: ['confidential'],
  private: ['confidential', 'privacy'],
  delete: ['remove', 'update'],
  mail: ['email'],
  apply: ['application', 'resume', 'share'],
  guarantee: ['guarantee', 'guaranteed'],
};

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}\s]/gu, ' ');
const tokens = (s: string) => norm(s).split(/\s+/).filter((w) => w.length > 1);

document.querySelectorAll<HTMLElement>('[data-faq-root]').forEach((root) => {
  const input = root.querySelector<HTMLInputElement>('[data-faq-search]');
  const status = root.querySelector<HTMLElement>('[data-faq-status]');
  const empty = root.querySelector<HTMLElement>('[data-faq-empty]');
  if (!input || !status || !empty) return;
  const items = Array.from(root.querySelectorAll<HTMLDetailsElement>('[data-faq]')).map((el) => ({
    el,
    q: norm(el.querySelector('summary')?.textContent ?? ''),
    text: norm(el.textContent ?? ''),
  }));
  const groups = Array.from(root.querySelectorAll<HTMLElement>('[data-faq-group]'));

  let timer = 0;
  const run = () => {
    const words = tokens(input.value);
    if (!words.length) {
      delete root.dataset.searching;
      items.forEach((i) => (i.el.hidden = false));
      groups.forEach((g) => delete g.dataset.empty);
      status.textContent = '';
      empty.hidden = true;
      return;
    }
    root.dataset.searching = '';
    let shown = 0;
    for (const item of items) {
      let score = 0;
      for (const w of words) {
        const variants = [w, ...(SYNONYMS[w] ?? [])];
        if (variants.some((v) => item.q.includes(v))) score += 2;
        else if (variants.some((v) => item.text.includes(v))) score += 1;
      }
      const match = score >= Math.max(1, Math.ceil(words.length * 0.75));
      item.el.hidden = !match;
      if (match) shown++;
    }
    groups.forEach((g) => {
      const any = g.querySelector('[data-faq]:not([hidden])');
      if (any) delete g.dataset.empty;
      else g.dataset.empty = '';
    });
    status.textContent = shown ? `${shown} ${shown === 1 ? 'answer matches' : 'answers match'} "${input.value.trim()}".` : '';
    empty.hidden = shown > 0;
    if (shown === 1) {
      const only = items.find((i) => !i.el.hidden);
      if (only) only.el.open = true;
    }
  };

  input.addEventListener('input', () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(run, 120);
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && input.value) {
      input.value = '';
      run();
    }
  });
  root.querySelectorAll<HTMLButtonElement>('[data-faq-suggest]').forEach((b) =>
    b.addEventListener('click', () => {
      input.value = b.dataset.faqSuggest ?? '';
      run();
      input.focus();
    }),
  );
});
