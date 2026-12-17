/* Webflow build: the Word brief lives on the Webflow CDN; paths are looked up here (the prototype ships only scope 7). */
var OS_RESTORE_FILES = {"/assets/outerdoc/od/restoration/lakeshore-scope-7.docx":"https://cdn.prod.website-files.com/6b1f76b92ecc045b577eaf33/6b2422a5418f2ba7c10c8f6c_lakeshore-scope-7.docx"};
(() => {
  const form = document.querySelector('[data-restore-controls]');
  if (!form) return;
  const groups = [...form.querySelectorAll('[data-scope-group]')];
  const lines = [...document.querySelectorAll('[data-scope-line]')];
  const equipment = form.querySelector('[data-air-decision]');
  const prepare = form.querySelector('button[type="submit"]');
  const actions = document.querySelector('[data-reviewed-actions]');
  const download = actions.querySelector('[data-word]');
  const total = document.querySelector('[data-scope-total]');
  const note = document.querySelector('[data-scope-note]');
  const status = form.querySelector('[data-scope-status]');
  const currency = new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'});

  function selections() {
    const mask = groups.reduce((value, choice) => choice.checked ? value | Number(choice.value) : value, 0);
    return {mask, held: Boolean(mask & 1) && form.elements.air.value === 'hold'};
  }

  function refresh() {
    const {mask, held} = selections();
    equipment.disabled = !(mask & 1);
    equipment.hidden = equipment.disabled;
    let cents = 0;
    for (const line of lines) {
      line.hidden = !(mask & Number(line.dataset.scopeLine)) || (held && line.hasAttribute('data-air'));
      if (!line.hidden) cents += Number(line.dataset.cents);
    }
    total.textContent = currency.format(cents / 100);
    note.textContent = held ? 'Air movers held for clarification. Confirm 36 equipment-days against the dry-out record before including this line.'
      : (mask & 1) ? 'Air movers included after review of nine air movers for four days, totaling 36 equipment-days.'
      : 'Extraction and drying are outside this brief.';
    prepare.disabled = mask === 0;
    actions.hidden = true;
    download.removeAttribute('href');
    status.textContent = mask ? 'Review the selected scope before export.' : 'Choose at least one scope group.';
  }

  form.addEventListener('change', refresh);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const {mask, held} = selections();
    if (!mask) return;
    const file = '/assets/outerdoc/od/restoration/lakeshore-scope-' + mask + (held ? '-hold' : '') + '.docx';
    download.href = OS_RESTORE_FILES[file] || file;
    actions.hidden = false;
    status.textContent = 'Brief prepared. The selected lines are ready for Word or print.';
    download.focus();
  });
  actions.querySelector('[data-print]').addEventListener('click', () => window.print());
  form.hidden = false;
  refresh();
})();
