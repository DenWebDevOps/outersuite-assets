const purchaseMoney = new Intl.NumberFormat("en-US", {style:"currency", currency:"USD"});
for (const card of document.querySelectorAll("[data-release]")) {
  const freight = card.querySelector("[data-release-freight]");
  const note = card.querySelector("[data-release-note]");
  const download = card.querySelector("[data-release-file]");
  const source = download.getAttribute("href");
  function updateRequest() {
    const raw = freight?.value.trim() || "";
    let quoted = "Awaiting quote";
    let combined = "Pending freight";
    const valid = !raw || /^\$?(?:\d{1,8}|\d{1,3}(?:,\d{3}){1,2})(?:\.\d{1,2})?$/.test(raw);
    if (raw && valid) {
      const [dollars, fraction = ""] = raw.replace(/[$,]/g, "").split(".");
      const cents = Number(dollars) * 100 + Number(fraction.padEnd(2, "0"));
      quoted = purchaseMoney.format(cents / 100);
      combined = purchaseMoney.format((Number(card.dataset.cents) + cents) / 100);
    }
    if (freight) {
      freight.setAttribute("aria-invalid", String(!valid));
      card.querySelector("[data-freight-feedback]").textContent = valid ? "" : "Enter a dollar amount with up to two decimal places.";
      card.querySelector("[data-freight-view]").textContent = valid ? quoted : "Check freight amount";
      card.querySelector("[data-total-view]").textContent = valid ? combined : "Pending correction";
    }
    download.hidden = !valid;
    if (!valid) {
      download.removeAttribute("href");
      return;
    }
    download.href = source;
  }
  card.querySelector(".purchase-edit").hidden = false;
  freight?.addEventListener("input", updateRequest);
  note.addEventListener("input", updateRequest);
  updateRequest();
}
