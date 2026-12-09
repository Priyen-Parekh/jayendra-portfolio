/**
 * Hides vacancies whose closing date has passed since the site was last
 * built, and shows the no-vacancy message if none are left. Rebuilding the
 * site (any deploy) removes expired jobs and their structured data entirely.
 */
const today = new Date();
const stamp = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

document.querySelectorAll<HTMLElement>('[data-jobs]').forEach((list) => {
  const cards = Array.from(list.querySelectorAll<HTMLElement>('[data-job]'));
  let visible = 0;
  for (const card of cards) {
    const expired = (card.dataset.validThrough ?? '9999-12-31') < stamp;
    card.hidden = expired;
    if (!expired) visible++;
  }
  if (cards.length && visible === 0) {
    list.hidden = true;
    const empty = list.parentElement?.querySelector<HTMLElement>('[data-jobs-empty]');
    if (empty) empty.hidden = false;
  }
});
