(() => {
  const form = document.querySelector('[data-rfi-form]');
  if (!form) return;
  const fields = form.querySelector('[data-counts]');
  const units = [...fields.querySelectorAll('[data-unit]')];
  const revision = fields.querySelector('[data-revision]');
  const reference = document.querySelector('[data-source-ref]');
  const rows = [...document.querySelectorAll('[data-output-unit]')];
  const headers = [...document.querySelector('[data-csv-headings]').content.querySelectorAll('span')].map(span => span.textContent);
  const sheetState = document.querySelector('[data-sheet-state]');
  const status = form.querySelector('[data-rfi-status]');
  const approve = form.querySelector('[data-approve]');
  const exports = document.querySelector('[data-rfi-exports]');
  const download = exports.querySelector('[data-schedule-download]');
  const leafTotal = document.querySelector('[data-leaf-total]');
  const faceTotal = document.querySelector('[data-face-total]');
  let fileUrl;

  function invalidate() {
    if (fileUrl) URL.revokeObjectURL(fileUrl);
    fileUrl = null;
    download.removeAttribute('href');
    exports.hidden = true;
  }

  function sourceName() {
    return revision.value === revision.defaultValue && units.every(input => input.value === input.defaultValue)
      ? 'Illustrative opening schedule' : 'Revised illustrative opening schedule';
  }

  function update() {
    invalidate();
    const received = form.elements.reply.value === 'received';
    fields.disabled = !received;
    fields.hidden = !received;
    let leaves = 0;
    let complete = received;
    for (const [i, unit] of units.entries()) {
      const valid = received && unit.validity.valid && /^\d{1,3}$/.test(unit.value);
      const count = valid ? Number(unit.value) : null;
      complete = complete && valid;
      if (valid) leaves += count;
      rows[i].querySelector('[data-leaves]').textContent = valid ? String(count) : '—';
      rows[i].querySelector('[data-faces]').textContent = valid ? String(count * 2) : '—';
      if (received && !valid) unit.setAttribute('aria-invalid', 'true');
      else unit.removeAttribute('aria-invalid');
    }
    leafTotal.textContent = complete ? String(leaves) : '—';
    faceTotal.textContent = complete ? String(leaves * 2) : '—';
    const validRevision = received && revision.validity.valid && /^[1-9]\d?$/.test(revision.value);
    reference.textContent = !received ? 'Owner response outstanding' : validRevision ? 'Opening schedule · Rev ' + revision.value : 'Revision required';
    if (received && !validRevision) revision.setAttribute('aria-invalid', 'true');
    else revision.removeAttribute('aria-invalid');
    approve.disabled = !complete || !validRevision;
    sheetState.textContent = !received ? 'Awaiting written counts' : complete ? 'Draft for estimator review' : 'Incomplete opening schedule';
    status.textContent = !received ? 'Waiting for written counts.' : !complete ? 'Enter a whole number from 0 to 999 for each apartment.'
      : !validRevision ? 'Enter a schedule revision from 1 to 99.' : 'Check each apartment before approving the handoff.';
  }

  form.addEventListener('input', update);
  form.addEventListener('submit', event => {
    event.preventDefault();
    update();
    if (approve.disabled) return;
    const output = [headers];
    const source = sourceName();
    for (const unit of units) {
      const count = Number(unit.value);
      output.push([form.dataset.project, source, Number(revision.value), form.dataset.basis, form.dataset.line, unit.dataset.unit, count, 2, count * 2, 'Excluded', 'Unit rate pending']);
    }
    const csv = output.map(line => line.join(',')).join('\r\n') + '\r\n';
    fileUrl = URL.createObjectURL(new Blob(['\uFEFF', csv], {type: 'text/csv;charset=utf-8'}));
    download.href = fileUrl;
    exports.hidden = false;
    sheetState.textContent = 'Quantities reviewed · ' + source;
    status.textContent = 'Approved for pricing. Labor and material rates are still pending.';
    download.focus();
  });
  exports.querySelector('[data-rfi-print]').addEventListener('click', () => window.print());
  form.hidden = false;
  update();
})();
