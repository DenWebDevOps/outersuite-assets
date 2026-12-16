(() => {
  const form = document.querySelector('[data-contract-form]');
  if (!form) return;
  const inputs = [...form.querySelectorAll('[data-draft]')];
  const rows = [...document.querySelectorAll('[data-check]')];
  const audit = document.querySelector('[data-audit]');
  const tools = document.querySelector('[data-audit-actions]');
  const status = document.querySelector('[data-contract-status]');
  const apply = tools.querySelector('[data-apply]');
  const download = tools.querySelector('[data-audit-download]');
  const columns = [...document.querySelector('[data-contract-columns]').content.children].map(el => el.textContent);
  const references = [...document.querySelector('[data-contract-reference]').content.children].map(el => el.dataset);
  const mast = document.querySelector('.contract-mast h2');
  const project = mast ? mast.textContent : (document.querySelector('[data-contract-project]')?.dataset.contractProject || 'Foundry Commons');
  const dollars = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD', maximumFractionDigits:0});
  const dollarsAndCents = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD'});
  let fileUrl;

  function format(value, unit) {
    if (unit === 'USD') return (Number.isInteger(value) ? dollars : dollarsAndCents).format(value);
    return value + (Math.abs(value) === 1 ? ' day' : ' days');
  }

  function invalidate() {
    if (fileUrl) URL.revokeObjectURL(fileUrl);
    fileUrl = null;
    download.removeAttribute('href');
    audit.hidden = true;
    tools.hidden = true;
    status.textContent = 'Draft changed. Check it against the source records.';
  }

  function finding(index, difference, unit) {
    const direction = difference > 0 ? 'above' : 'below';
    if (index === 0) return 'The reported contract is ' + format(Math.abs(difference), unit) + ' ' + direction + ' the approved contract: the base contract plus CO-001, which the owner signed on January 20.';
    if (index === 1) return 'The reported extension is ' + format(Math.abs(difference), unit) + ' ' + direction + ' the approved time. CO-001 added two working days when the owner signed it on January 20.';
    return 'The payment request is ' + format(Math.abs(difference), unit) + ' ' + direction + ' application 01. Check earned work and the retainage held.';
  }

  function csvLine(cells) {
    return cells.map(value => {
      const text = String(value);
      return /[",\r\n]/.test(text) ? '"' + text.replaceAll('"', '""') + '"' : text;
    }).join(',');
  }

  form.addEventListener('input', event => {
    event.target.setCustomValidity('');
    invalidate();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const results = [];
    for (const [i, input] of inputs.entries()) {
      const {unit, supported} = rows[i].dataset;
      const pattern = unit === 'USD' ? /^\d+(?:\.\d{1,2})?$/ : /^\d+$/;
      if (!pattern.test(input.value) || !input.validity.valid) {
        input.setCustomValidity(unit === 'USD' ? 'Enter an amount in dollars and cents.' : 'Enter a whole number of working days.');
        input.reportValidity();
        return;
      }
      const draft = Number(input.value), record = Number(supported);
      results.push({draft, record, difference:Math.round((draft - record) * 100) / 100});
    }
    invalidate();
    const findings = [];
    const csv = [columns];
    for (const [i, row] of rows.entries()) {
      const {draft, record, difference} = results[i];
      const data = row.dataset;
      row.querySelector('[data-reported]').textContent = format(draft, data.unit);
      row.querySelector('[data-variance]').textContent = difference ? (difference > 0 ? '+' : '') + format(difference, data.unit) : 'Matches';
      row.classList.toggle('has-variance', difference !== 0);
      if (difference) findings.push(finding(i, difference, data.unit));
      csv.push([project, data.record, data.label, draft, record, difference, data.unit, difference ? 'Check draft' : 'Matches record', data.source]);
    }
    for (const data of references) csv.push([project, data.record, data.label, '', data.value, '', data.unit, 'Reference', data.source]);
    const needsReview = findings.length > 0;
    audit.querySelector('[data-audit-heading]').textContent = needsReview ? 'Contract discrepancies' : 'Reviewed contract status';
    audit.querySelector('[data-verdict]').textContent = needsReview
      ? findings.length + (findings.length === 1 ? ' field differs' : ' fields differ') + ' from the job records. Hold the draft for correction.'
      : 'All three figures match the source documents. This summary is ready for the project file.';
    const list = audit.querySelector('[data-findings]');
    list.replaceChildren(...findings.map(text => {const li = document.createElement('li'); li.textContent = text; return li;}));
    list.hidden = !needsReview;
    apply.hidden = !needsReview;
    fileUrl = URL.createObjectURL(new Blob(['\uFEFF', csv.map(csvLine).join('\r\n') + '\r\n'], {type:'text/csv;charset=utf-8'}));
    download.href = fileUrl;
    download.download = needsReview ? 'foundry-contract-discrepancies.csv' : 'foundry-contract-status.csv';
    download.textContent = needsReview ? 'Download discrepancy list (CSV)' : 'Download reviewed status (CSV)';
    audit.hidden = false;
    tools.hidden = false;
    const comparison = audit.querySelector('.contract-comparison');
    if (comparison.scrollWidth > comparison.clientWidth) comparison.tabIndex = 0;
    else comparison.removeAttribute('tabindex');
    status.textContent = '';
    audit.focus();
  });
  apply.addEventListener('click', () => {
    inputs.forEach((input, i) => {input.value = rows[i].dataset.supported; input.setCustomValidity('');});
    invalidate();
    status.textContent = 'Supported figures applied. Check the revised report to release the summary.';
    form.querySelector('button').focus();
  });
  tools.querySelector('[data-audit-print]').addEventListener('click', () => window.print());
  document.querySelector('[data-contract-controls]').hidden = false;
})();
