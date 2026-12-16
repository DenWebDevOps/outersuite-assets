(() => {
  const form = document.querySelector("[data-crew-form]");
  const day = form.querySelector("select");
  const confirmation = form.querySelector("[data-crew-confirm]");
  const reset = form.querySelector("[data-crew-reset]");
  const sheet = document.querySelector("[data-crew-sheet]");
  const pdf = document.querySelector("[data-crew-pdf]");
  const calendar = document.querySelector("[data-crew-calendar]");
  const message = document.querySelector("[data-crew-message]");
  const readSheet = document.querySelector("[data-crew-read]");
  const badge = sheet.querySelector("[data-crew-badge]");
  const start = sheet.querySelector("[data-crew-start]");
  const handoff = sheet.querySelector("[data-crew-handoff]");
  const held = {badge:badge.textContent, start:start.textContent, handoff:handoff.textContent, pdf:pdf.getAttribute("href"), label:pdf.textContent};

  function showHold() {
    sheet.removeAttribute("data-released");
    badge.textContent = held.badge;
    start.textContent = held.start;
    handoff.textContent = held.handoff;
    pdf.href = held.pdf;
    pdf.textContent = held.label;
    calendar.hidden = true;
    calendar.removeAttribute("href");
    reset.hidden = true;
    readSheet.hidden = true;
    for (const cell of sheet.querySelectorAll("[aria-current]")) cell.removeAttribute("aria-current");
  }

  day.addEventListener("change", () => {
    confirmation.checked = false;
    confirmation.disabled = !day.value;
    showHold();
    message.textContent = day.value ? "Start proposed. Confirm the handoff for this workday." : "Crew dispatch is on hold.";
  });
  confirmation.addEventListener("change", () => {
    if (!confirmation.checked) showHold();
    message.textContent = confirmation.checked ? "Issue the call sheet to record the release." : "Crew dispatch is on hold.";
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (!form.reportValidity() || !confirmation.checked || confirmation.disabled) return;
    const chosen = day.selectedOptions[0];
    sheet.setAttribute("data-released", "");
    badge.textContent = "Crew released";
    start.textContent = chosen.textContent + ", " + day.value.slice(0, 4);
    handoff.textContent = "Steel foreman confirmation recorded for the selected day";
    for (const cell of sheet.querySelectorAll("[data-crew-day]")) {
      if (cell.dataset.crewDay === day.value) cell.setAttribute("aria-current", "date");
    }
    pdf.href = chosen.dataset.pdf;
    pdf.textContent = "Download crew call sheet (PDF)";
    calendar.href = chosen.dataset.calendar;
    calendar.hidden = false;
    reset.hidden = false;
    readSheet.hidden = false;
    message.textContent = "Call sheet issued for " + chosen.textContent + ". The calendar file is ready.";
  });
  reset.addEventListener("click", () => {
    form.reset();
    confirmation.disabled = true;
    showHold();
    message.textContent = "Crew returned to hold. A new start requires foreman confirmation.";
    day.focus();
  });
  form.hidden = false;
})();
