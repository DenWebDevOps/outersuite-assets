(() => {
  const lab = document.querySelector("[data-leveling]");
  if (!lab) return;
  const input = lab.querySelector("#patch-allowance");
  const total = lab.querySelector("[data-working]");
  const comparison = lab.querySelector("[data-comparison]");
  const budgetResult = lab.querySelector("[data-budget-result]");
  // The leveled total in the bid table follows the allowance (pages_modules.leveling_board).
  const cell = document.querySelector("[data-leveled]");
  const row = cell ? cell.closest("tr") : null;
  const low = document.querySelector(".pp-low");
  const setCell = (text, leveled) => {
    if (!cell) return;
    cell.textContent = text;
    row.classList.toggle("pp-leveled", leveled);
  };
  const emptyTitle = total.textContent;
  const emptyComparison = comparison.textContent;
  const quote = Number(lab.dataset.quote) * 100;
  const complete = Number(lab.dataset.complete) * 100;
  const budget = Number(lab.dataset.budget) * 100;
  const dollars = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  const money = (cents) => dollars.format(cents / 100);

  function update() {
    const text = input.value.trim();
    input.removeAttribute("aria-invalid");
    budgetResult.textContent = "";
    if (!text) {
      setCell("Needs allowance", false);
      if (low) low.classList.add("pp-low-on");
      total.textContent = emptyTitle;
      comparison.textContent = emptyComparison;
      return;
    }
    const match =
      /^\$?(?:(\d+|\d{1,3}(?:,\d{3})+)(?:\.(\d{0,2}))?|\.(\d{1,2}))$/.exec(
        text,
      );
    const whole = match ? Number((match[1] || "0").replaceAll(",", "")) : NaN;
    if (!match || whole > 9_999_999_999) {
      input.setAttribute("aria-invalid", "true");
      setCell("Check the allowance", false);
      total.textContent = "Check the allowance";
      comparison.textContent =
        "Enter $0 to $9,999,999,999.99 with up to two decimal places.";
      return;
    }
    const cents = Number((match[2] || match[3] || "").padEnd(2, "0"));
    const working = quote + whole * 100 + cents;
    total.textContent = money(working);
    setCell(money(working), true);
    if (row) row.classList.toggle("pp-lowest", working < complete);
    if (low) low.classList.toggle("pp-low-on", working >= complete);
    const difference = working - complete;
    comparison.textContent =
      difference === 0
        ? "Level with Peak’s bid including patching."
        : money(Math.abs(difference)) +
          (difference < 0 ? " below" : " above") +
          " Peak’s bid including patching.";
    const room = budget - working;
    budgetResult.textContent =
      room === 0
        ? "At the package budget."
        : money(Math.abs(room)) +
          (room > 0 ? " under" : " over") +
          " the package budget.";
  }

  input.addEventListener("input", update);
  const preset = new URLSearchParams(location.search).get("patching");
  if (preset && /^\d{1,10}(?:\.\d{1,2})?$/.test(preset)) input.value = preset;
  update();
  lab.querySelector("[data-allowance-control]").hidden = false;
})();
