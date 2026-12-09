/**
 * Accessible tabs (WAI-ARIA tabs pattern, automatic activation).
 * Markup: [data-tabs] > [role=tablist] > button[role=tab][aria-controls][data-hash?]
 * and [role=tabpanel] elements. The server renders the first tab selected;
 * without JavaScript a <noscript> style shows every panel and hides the tab list.
 * A tab with data-hash is selected when the page URL ends in #that-hash.
 */
function initTabs(root: HTMLElement) {
  if (root.dataset.tabsReady) return;
  root.dataset.tabsReady = 'true';
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[role="tab"]')).filter(
    (t) => t.closest('[data-tabs]') === root,
  );
  if (!tabs.length) return;

  const select = (tab: HTMLButtonElement, focus = false) => {
    for (const t of tabs) {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls') ?? '');
      if (panel) panel.hidden = !on;
    }
    if (focus) tab.focus();
    root.dataset.active = tab.dataset.value ?? '';
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      const last = tabs.length - 1;
      // Both arrow axes work: some tab lists switch between a row and a column with screen width.
      let target: number | null = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') target = i === last ? 0 : i + 1;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') target = i === 0 ? last : i - 1;
      else if (e.key === 'Home') target = 0;
      else if (e.key === 'End') target = last;
      if (target === null) return;
      e.preventDefault();
      select(tabs[target], true);
    });
  });

  const fromHash = (scroll: boolean) => {
    const hash = decodeURIComponent(location.hash.slice(1));
    if (!hash) return;
    const match = tabs.find((t) => t.dataset.hash === hash);
    if (!match) return;
    select(match);
    if (scroll) root.scrollIntoView({ block: 'start' });
  };
  fromHash(true);
  window.addEventListener('hashchange', () => fromHash(true));
}

document.querySelectorAll<HTMLElement>('[data-tabs]').forEach(initTabs);
