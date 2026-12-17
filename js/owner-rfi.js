(() => {
  const form = document.querySelector('[data-owner-rfi]');
  if (!form) return;
  const paper = form.querySelector('.rfi-paper');
  const status = form.querySelector('[data-rfi-status]');
  const original = form.querySelector('#cite-original');
  const due = form.querySelector('#owner-due');
  const fields = [...paper.querySelectorAll('[data-text]')].map(output => ({
    key:output.dataset.text, output, input:form.querySelector('#owner-' + output.dataset.text)
  }));
  const dateText = form.querySelector('[data-date-text]');
  const prepare = form.querySelector('[data-prepare]');
  const tools = form.querySelector('[data-output-tools]');
  const download = form.querySelector('[data-rfi-word]');
  const dateFormat = new Intl.DateTimeFormat('en-US',{dateStyle:'long',timeZone:'UTC'});
  let reviewed = null;

  function sync() {
    const values = {};
    for (const {key, input, output} of fields) {
      values[key] = input.value.trim();
      output.textContent = values[key];
      input.setCustomValidity(values[key] ? '' : 'Enter the wording for this field.');
    }
    values.due = due.value && due.validity.valid ? dateFormat.format(due.valueAsDate) : 'Before revised pricing';
    dateText.textContent = values.due;
    form.querySelector('[data-cite="bid-scope"]').hidden = !original.checked;
    return {fields:values, omitBlocks:original.checked ? [] : ['bid-scope'],
            omitLinks:original.checked ? [] : ['rId-bid-scope']};
  }
  function showEditing(edit) {
    for (const group of form.querySelectorAll('[data-edit-field]')) group.hidden = !edit;
    for (const {output} of fields) output.hidden = edit;
    dateText.hidden = edit;
    prepare.hidden = !edit;
    tools.hidden = edit;
    download.disabled = false;
  }
  form.addEventListener('input', sync);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const request = sync();
    if (!form.reportValidity()) return;
    reviewed = request;
    showEditing(false);
    paper.focus({preventScroll:true});
    paper.scrollIntoView({block:'start',behavior:'instant'});
    status.textContent = 'Owner copy prepared. The Word document includes space for a written reply.';
  });
  form.querySelector('[data-rfi-edit]').addEventListener('click', () => {
    reviewed = null;
    showEditing(true);
    fields[0].input.focus();
    status.textContent = '';
  });
  download.addEventListener('click', async () => {
    const request = reviewed;
    if (!request) return;
    download.disabled = true;
    try {
      const {fillWordTemplate} = await import('./word-fields.js');
      const file = await fillWordTemplate(form.dataset.template, request);
      if (reviewed !== request) return;
      const url = URL.createObjectURL(file);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'lakeline-commons-door-finish-rfi.docx';
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      status.textContent = 'Editable RFI downloaded.';
    } catch {
      if (reviewed === request) status.textContent = 'The Word file could not be prepared. Try again or print the owner copy.';
    } finally {
      if (reviewed === request) download.disabled = false;
    }
  });
  form.querySelector('[data-rfi-print]').addEventListener('click', () => {if (reviewed) window.print();});
  sync();
  showEditing(true);
})();
