/**
 * Site-wide behaviour: sticky header state, dropdown menus, the mobile menu,
 * copy buttons, the mobile action bar and the copyright year.
 * Everything here enhances pages that already work without JavaScript.
 */
import { copyText, toast } from './clipboard';

document.documentElement.classList.add('js');

/* ---------- Header state ---------- */
const header = document.querySelector<HTMLElement>('[data-header]');
const onScroll = () => {
  if (!header) return;
  if (window.scrollY > 12) header.setAttribute('data-scrolled', '');
  else header.removeAttribute('data-scrolled');
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- Desktop dropdown menus ---------- */
const menus = Array.from(document.querySelectorAll<HTMLElement>('[data-menu]'));
const closeMenu = (li: HTMLElement, suppressHover = false) => {
  li.removeAttribute('data-open');
  li.querySelector('[data-menu-btn]')?.setAttribute('aria-expanded', 'false');
  if (suppressHover) li.setAttribute('data-closed', '');
};
menus.forEach((li) => {
  const btn = li.querySelector<HTMLButtonElement>('[data-menu-btn]');
  btn?.addEventListener('click', () => {
    const open = li.hasAttribute('data-open');
    menus.forEach((m) => m !== li && closeMenu(m));
    if (open) closeMenu(li, true);
    else {
      li.removeAttribute('data-closed');
      li.setAttribute('data-open', '');
      btn.setAttribute('aria-expanded', 'true');
    }
  });
  li.addEventListener('mouseleave', () => li.removeAttribute('data-closed'));
  li.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMenu(li, true);
      btn?.focus();
    }
  });
  li.addEventListener('focusout', (e) => {
    if (!li.contains(e.relatedTarget as Node)) {
      closeMenu(li);
      li.removeAttribute('data-closed');
    }
  });
});
document.addEventListener('click', (e) => {
  menus.forEach((li) => {
    if (!li.contains(e.target as Node)) closeMenu(li);
  });
});

/* ---------- Mobile menu ---------- */
const toggle = document.querySelector<HTMLButtonElement>('[data-mobile-toggle]');
const panel = document.querySelector<HTMLElement>('[data-mobile-menu]');
const outside = () => [document.querySelector('main'), document.querySelector('footer'), document.querySelector('[data-action-bar]')];
const setMobile = (open: boolean) => {
  if (!toggle || !panel) return;
  toggle.setAttribute('aria-expanded', String(open));
  toggle.querySelector('.menu-toggle-label')!.textContent = open ? 'Close' : 'Menu';
  panel.hidden = !open;
  document.body.style.overflow = open ? 'hidden' : '';
  outside().forEach((el) => {
    if (!el) return;
    if (open) el.setAttribute('inert', '');
    else el.removeAttribute('inert');
  });
  if (open) panel.querySelector<HTMLElement>('a, button')?.focus();
};
toggle?.addEventListener('click', () => setMobile(toggle.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && toggle?.getAttribute('aria-expanded') === 'true') {
    setMobile(false);
    toggle.focus();
  }
});
panel?.addEventListener('click', (e) => {
  if ((e.target as HTMLElement).closest('a')) setMobile(false);
});
window.matchMedia('(min-width: 1181px)').addEventListener('change', (e) => {
  if (e.matches) setMobile(false);
});

/* ---------- Copy buttons ---------- */
document.addEventListener('click', async (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-copy]');
  if (!btn) return;
  const value = btn.dataset.copy ?? '';
  const ok = await copyText(value);
  const label = btn.querySelector<HTMLElement>('[data-copy-text]');
  const original = label?.textContent ?? '';
  if (ok) {
    btn.dataset.state = 'copied';
    if (label) label.textContent = btn.dataset.copyDone ?? 'Copied';
    toast(`Copied ${value} to your clipboard.`);
    window.setTimeout(() => {
      delete btn.dataset.state;
      if (label) label.textContent = original;
    }, 2200);
  } else {
    toast('Copying is not available in this browser. Select the address and copy it manually.', 5000);
  }
});

/* ---------- Mobile action bar ---------- */
const bar = document.querySelector<HTMLElement>('[data-action-bar]');
if (bar) {
  const hero = document.querySelector('[data-hero]');
  let heroVisible = false;
  let typing = false;
  const update = () => {
    if (heroVisible || typing) bar.setAttribute('data-hidden', '');
    else bar.removeAttribute('data-hidden');
  };
  if (hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      heroVisible = entry.isIntersecting && entry.intersectionRatio > 0.35;
      update();
    }, { threshold: [0, 0.35, 0.7] }).observe(hero);
  }
  document.addEventListener('focusin', (e) => {
    typing = (e.target as HTMLElement).matches('input, textarea, select');
    update();
  });
  document.addEventListener('focusout', () => {
    typing = false;
    update();
  });
}

/* ---------- Current year ---------- */
document.querySelectorAll('[data-year]').forEach((el) => {
  el.textContent = String(new Date().getFullYear());
});
