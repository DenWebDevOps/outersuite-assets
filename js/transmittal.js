(() => {
  const desk = document.querySelector('[data-transmittal]');
  if (!desk) return;
  const form = desk.querySelector('form');
  const sheet = desk.querySelector('.trans-sheet');
  const to = form.querySelector('input');
  const note = form.querySelector('textarea');
  const rows = [...form.querySelectorAll('[data-key]')];
  const tools = desk.querySelector('.trans-tools');
  const download = tools.querySelector('[data-trans-word]');
  const status = desk.querySelector('[role=status]');
  let snapshot;
  function update() {
    const previous = snapshot;
    snapshot = null;
    tools.hidden = true;
    const entries = rows.map(row => {
      const mode = row.querySelector('select').value;
      const key = row.dataset.key;
      const line = sheet.querySelector('[data-line="' + key + '"]');
      line.hidden = mode === 'omit';
      const purpose = mode === 'reference' ? desk.dataset.reference : row.dataset.purpose;
      const action = mode === 'reference' ? desk.dataset.referenceAction : row.dataset.action;
      line.querySelector('[data-purpose-text]').textContent = purpose;
      line.querySelector('[data-action-text]').textContent = action;
      return {key, mode, purpose, action};
    });
    const count = entries.filter(item => item.mode !== 'omit').length;
    const response = sheet.querySelector('[data-trans-response]');
    const needsResponse = response ? entries.some(item => item.mode === 'recommended') : undefined;
    if (response) response.hidden = !needsResponse;
    sheet.querySelector('[data-number]').textContent = count + (count === 1 ? ' document' : ' documents');
    sheet.querySelector('[data-to]').textContent = to.value.trim() || 'Recipient required';
    sheet.querySelector('[data-note-text]').textContent = note.value.trim();
    sheet.querySelector('.trans-note').hidden = !note.value.trim();
    to.setCustomValidity(to.value.trim() ? '' : 'Enter the recipient’s name or role.');
    form.querySelector('[type=submit]').disabled = !count;
    status.textContent = !count ? 'Select at least one document to prepare a cover sheet.' : previous ? 'Cover edited. Prepare it again to download or print.' : '';
    return {recipient:to.value.trim(), note:note.value.trim(), entries, needsResponse};
  }
  form.addEventListener('input', update);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const current = update();
    if (!current.entries.some(item => item.mode !== 'omit') || !form.reportValidity()) return;
    snapshot = current;
    tools.hidden = false;
    download.disabled = false;
    status.textContent = 'Cover sheet prepared for ' + current.recipient + '.';
    sheet.focus();
  });
  download.addEventListener('click', async () => {
    const current = snapshot;
    if (!current) return;
    download.disabled = true;
    try {
      const {makeCover} = await import('./transmittal-word.js');
      const blob = await makeCover(desk.dataset.master, current);
      if (snapshot !== current) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = desk.dataset.filename || 'foundry-commons-document-transmittal.docx';
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      status.textContent = 'Word cover downloaded with the selected documents and actions.';
    } catch {
      if (snapshot === current) status.textContent = 'The Word file could not be prepared. Try again or print the reviewed cover.';
    } finally {
      if (snapshot === current) download.disabled = false;
    }
  });
  tools.querySelector('[data-trans-print]').addEventListener('click', () => { if (snapshot) window.print(); });
  form.hidden = false;
  update();
})();
