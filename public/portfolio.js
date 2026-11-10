(() => {
  const form = document.getElementById('hiring-form');
  if (!form) return;
  const panel = document.getElementById('draft-panel');
  const draft = document.getElementById('email-draft');
  const status = document.getElementById('form-status');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const value = (key) => String(data.get(key) || '').trim();
    const rows = [
      ['Company', 'company'], ['Contact name', 'name'], ['Work email', 'email'],
      ['Phone', 'phone'], ['Industry', 'industry'], ['Location', 'location'],
      ['Roles', 'roles'], ['Number of openings', 'openings'], ['Timeline', 'timeline'],
      ['Additional requirements', 'notes']
    ];
    const body = 'Hello Jayendra,\n\nI would like to discuss recruitment support for our company.\n\n' +
      rows.map(([label, key]) => `${label}: ${value(key) || 'Not specified'}`).join('\n') +
      '\n\nPlease let me know the next steps to discuss the scope and terms.\n\nThank you,\n' + value('name');
    draft.value = body;
    document.getElementById('open-email').href = 'mailto:jsbrecruiter@outlook.com?subject=' +
      encodeURIComponent('Hiring inquiry — ' + value('company')) + '&body=' + encodeURIComponent(body);
    panel.hidden = false;
    status.textContent = 'Your draft is ready. Nothing has been sent. Open your email app or copy the inquiry and send it to jsbrecruiter@outlook.com.';
    draft.focus();
  });
  document.getElementById('copy-draft').addEventListener('click', async () => {
    try {
      if (!navigator.clipboard) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(draft.value);
      status.textContent = 'Inquiry copied. Paste it into an email to jsbrecruiter@outlook.com and send when ready.';
    } catch (_) {
      draft.focus(); draft.select();
      status.textContent = 'Draft selected. Use your device’s Copy command, then paste it into your email.';
    }
  });
})();
