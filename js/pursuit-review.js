(() => {
  const desk = document.querySelector('.pursuit-desk');
  if (!desk) return;
  const stageFilter = desk.querySelector('[data-stage-filter]');
  const dueFilter = desk.querySelector('[data-due-filter]');
  const choices = desk.querySelector('.pursuit-options');
  const status = desk.querySelector('[data-status]');
  const tools = desk.querySelector('[data-tools]');
  const money = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD', maximumFractionDigits:0});
  const text = (root, selector) => root.querySelector(selector).textContent;
  const records = [...desk.querySelectorAll('[data-record]')].map(panel => ({
    panel, key:panel.dataset.record, button:choices.querySelector('[data-select="' + panel.dataset.record + '"]'),
    name:text(panel, '[data-name]'), account:text(panel, '[data-client]'), scope:text(panel, '[data-scope]'),
    market:text(panel, '[data-market]'), due:panel.dataset.due, stage:panel.dataset.stage,
    value:Number(panel.dataset.value), source:panel.querySelector('.pursuit-source a').href,
    owner:panel.querySelector('input'), action:panel.querySelector('textarea'), state:'Suggested',
  }));
  let matches = [];
  let selected;

  function select(record) {
    selected = record;
    for (const r of records) {
      r.panel.hidden = r !== record;
      r.button.setAttribute('aria-pressed', String(r === record));
    }
  }
  function update() {
    status.textContent = '';
    const stage = stageFilter.value;
    const range = dueFilter.value;
    matches = records.filter(r => {
      const open = r.stage !== 'Won' && r.stage !== 'Lost';
      const stageFits = stage === 'all' || (stage === 'open' ? open : stage === r.stage);
      const dueFits = range === 'all' || (range === 'week'
        ? r.due >= desk.dataset.start && r.due <= desk.dataset.end
        : r.due > desk.dataset.end && r.due <= desk.dataset.nextEnd);
      return stageFits && dueFits;
    });
    for (const r of records) r.button.parentElement.hidden = !matches.includes(r);
    select(matches.includes(selected) ? selected : matches[0]);
    choices.hidden = !matches.length;
    tools.hidden = !matches.length;
    desk.querySelector('.pursuit-grid').hidden = !matches.length;
    desk.querySelector('.pursuit-empty').hidden = !!matches.length;
    const value = matches.reduce((sum,r) => sum + r.value, 0);
    desk.querySelector('[data-count]').textContent = matches.length + (matches.length === 1 ? ' pursuit' : ' pursuits') + ' · ' + money.format(value) + ' in bid value';
  }
  function setState(r, state) {
    r.state = state;
    r.panel.querySelector('[data-state]').textContent = state;
    r.panel.querySelector('[type="submit"]').disabled = state === 'Reviewed';
  }
  function validate(r) {
    for (const field of [r.owner, r.action]) {
      field.setCustomValidity(field.value.trim() ? '' : 'Enter an assignment before continuing.');
    }
    if (r.panel.querySelector('form').checkValidity()) return true;
    select(r);
    r.panel.querySelector('form').reportValidity();
    return false;
  }
  for (const r of records) {
    const form = r.panel.querySelector('form');
    form.hidden = false;
    r.panel.querySelector('.pursuit-task').hidden = true;
    r.button.addEventListener('click', () => { select(r); status.textContent = ''; });
    form.addEventListener('input', event => {
      event.target.setCustomValidity('');
      setState(r, 'Edited draft');
      status.textContent = '';
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!validate(r)) return;
      setState(r, 'Reviewed');
      status.textContent = r.name + ' follow-up reviewed for ' + r.owner.value.trim() + '.';
    });
  }
  function printable() {
    const sheet = desk.querySelector('[data-print-copy]');
    sheet.replaceChildren();
    function append(parent, tag, value) {
      const child = document.createElement(tag);
      child.textContent = value;
      parent.append(child);
      return child;
    }
    const logo = document.querySelector('.pursuit-snapshot header img').cloneNode(true);
    sheet.append(logo);
    append(sheet, 'h1', 'Weekly pursuit list');
    append(sheet, 'p', 'Illustrative sales review · February 1, 2027');
    append(sheet, 'p', stageFilter.selectedOptions[0].text + ' / ' + dueFilter.selectedOptions[0].text + ' · ' + text(desk, '[data-count]'));
    for (const r of matches) {
      const section = document.createElement('section');
      sheet.append(section);
      append(section, 'h2', r.name + ' · ' + money.format(r.value));
      append(section, 'p', r.account + ' · ' + r.scope + ' · ' + r.market);
      append(section, 'p', r.stage + ' · Bid due ' + r.due);
      append(section, 'strong', (r.owner.value.trim() || 'Unassigned') + ' · ' + r.state);
      append(section, 'p', r.action.value.trim() || 'Action pending');
    }
  }
  function csvCell(value) {
    let str = String(value);
    if (/^\s*[=+@\-\t\r\n]/.test(str)) str = "'" + str;
    return '"' + str.replaceAll('"','""') + '"';
  }
  function exportList() {
    if (!matches.length || !matches.every(validate)) return;
    const header = [...desk.querySelector('[data-columns]').content.children].map(c => c.textContent);
    const rows = matches.map(r => [r.name, r.account, r.scope, r.market, r.due, r.value,
      r.stage, r.owner.value.trim(), r.action.value.trim(), r.state, r.source]);
    const csv = [header, ...rows].map(row => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv], {type:'text/csv;charset=utf-8'}));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'contractor-pursuit-review-' + desk.dataset.start + '.csv';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    status.textContent = 'Downloaded ' + matches.length + (matches.length === 1 ? ' pursuit.' : ' pursuits.');
  }
  stageFilter.addEventListener('change', update);
  dueFilter.addEventListener('change', update);
  desk.querySelector('[data-show-all]').addEventListener('click', () => {
    stageFilter.value = dueFilter.value = 'all';
    update();
    stageFilter.focus();
  });
  desk.querySelector('[data-export]').addEventListener('click', exportList);
  desk.querySelector('[data-print]').addEventListener('click', () => {
    if (matches.every(validate)) { printable(); window.print(); }
  });
  window.addEventListener('beforeprint', printable);
  desk.querySelector('[data-filters]').hidden = false;
  desk.classList.add('pursuit-ready');
  update();
})();
