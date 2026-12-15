const directory = document.querySelector(".prospect-board");
if (directory) {
  const filters = directory.querySelector("form");
  const search = filters.querySelector("[type=search]");
  const market = filters.elements.market;
  const kind = filters.elements.kind;
  const clear = directory.querySelector("[data-clear]");
  const shortlist = directory.querySelector("[data-shortlist]");
  const originalCsv = shortlist.getAttribute("href");
  const rows = [...directory.querySelectorAll("tbody tr")];
  const panels = [...document.querySelectorAll("[data-account]")];
  const work = document.querySelector(".prospect-briefs") || document.querySelector(".prospect-work");
  let current;
  let csvUrl;

  function select(key) {
    current = key;
    for (const panel of panels) panel.hidden = panel.dataset.account !== key;
    for (const row of rows) {
      const link = row.querySelector("a");
      if (row.dataset.key === key) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
  }
  function refresh() {
    const terms = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    for (const row of rows) {
      const data = row.dataset;
      const text = [data.company, data.kind, data.market, data.portfolio].join(" ").toLowerCase();
      row.hidden = (market.value && data.market !== market.value) ||
        (kind.value && data.kind !== kind.value) || !terms.every(term => text.includes(term));
    }
    const matches = rows.filter(row => !row.hidden);
    const filtered = Boolean(search.value || market.value || kind.value);
    clear.hidden = !filtered;
    work.hidden = matches.length === 0;
    directory.querySelector(".prospect-empty").hidden = matches.length > 0;
    directory.querySelector("[data-match-count]").textContent = matches.length + " of " + rows.length + " sample accounts";
    if (!matches.some(row => row.dataset.key === current)) select(matches[0]?.dataset.key);
    if (csvUrl) URL.revokeObjectURL(csvUrl);
    csvUrl = undefined;
    shortlist.hidden = matches.length === 0;
    if (!matches.length) shortlist.removeAttribute("href");
    else if (matches.length === rows.length) shortlist.href = originalCsv;
    else {
      const records = matches.map(({dataset:d}) => [d.company, d.kind, d.market, d.portfolio, d.score]);
      const headers = ["Company", "Account type", "Market", "Portfolio", "Sample fit score"];
      const csv = [headers, ...records].map(row => row.map(value => '"' + value.replaceAll('"', '""') + '"').join(",")).join("\r\n");
      csvUrl = URL.createObjectURL(new Blob(["\uFEFF", csv, "\r\n"], {type:"text/csv;charset=utf-8"}));
      shortlist.href = csvUrl;
    }
  }
  function readAccount() {
    const chosen = rows.find(row => row.querySelector("a").hash === location.hash);
    if (!chosen) return;
    if (chosen.hidden) { filters.reset(); refresh(); }
    select(chosen.dataset.key);
    requestAnimationFrame(() => {
      const target = document.getElementById(location.hash.slice(1));
      if (target && !target.hidden) target.scrollIntoView({block:"start",behavior:"instant"});
    });
  }
  function applyFilters() {
    refresh();
    if (location.hash.startsWith("#account-") && location.hash !== "#account-" + current) {
      history.replaceState(null, "", "#directory");
    }
  }
  filters.hidden = false;
  filters.addEventListener("submit", event => event.preventDefault());
  search.addEventListener("input", applyFilters);
  market.addEventListener("change", applyFilters);
  kind.addEventListener("change", applyFilters);
  clear.addEventListener("click", () => { filters.reset(); applyFilters(); search.focus(); });
  directory.addEventListener("click", event => {
    const row = event.target.closest("tbody tr");
    if (row && event.target.closest("a") && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) select(row.dataset.key);
  });
  window.addEventListener("hashchange", readAccount);
  refresh();
  readAccount();

  for (const panel of panels) {
    const form = panel.querySelector("form");
    const input = form.querySelector("textarea");
    const preview = panel.querySelector("[data-draft-preview]");
    const status = panel.querySelector("[data-draft-status]");
    const file = panel.querySelector("[data-email-file]");
    const edit = panel.querySelector("[data-edit-draft]");
    const original = file.getAttribute("href");
    const header = panel.querySelector("[data-email-header]").content.textContent.replace(/\r?\n/g, "\r\n");
    let messageUrl;
    function editDraft() {
      if (messageUrl) URL.revokeObjectURL(messageUrl);
      messageUrl = undefined;
      form.hidden = false;
      preview.hidden = true;
      edit.hidden = true;
      file.hidden = true;
      file.removeAttribute("href");
      status.textContent = "Review the wording before downloading the draft.";
    }
    editDraft();
    input.addEventListener("input", () => input.setCustomValidity(""));
    edit.addEventListener("click", () => { editDraft(); input.focus(); });
    form.addEventListener("submit", event => {
      event.preventDefault();
      const text = input.value.trim();
      if (!text) { input.setCustomValidity("Enter a message to review."); input.reportValidity(); return; }
      if (text === input.defaultValue) file.href = original;
      else {
        const bytes = new TextEncoder().encode(text.replace(/\r?\n/g, "\r\n") + "\r\n");
        const body = btoa(String.fromCharCode(...bytes)).match(/.{1,76}/g).join("\r\n");
        messageUrl = URL.createObjectURL(new Blob([header, "\r\n\r\n", body, "\r\n"], {type:"message/rfc822"}));
        file.href = messageUrl;
      }
      panel.querySelector("[data-draft-text]").textContent = text;
      form.hidden = true;
      preview.hidden = false;
      file.hidden = false;
      edit.hidden = false;
      status.textContent = "Reviewed draft. Add the recipient in your email app.";
      file.focus();
    });
  }
}
