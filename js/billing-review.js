(() => {
  const dollars = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  // Only the four whole percentages travel in the link. Each page supplies its own contract values.
  function readProgress() {
    if (!location.hash.startsWith("#progress=") && location.hash !== "#progress") return null;
    const match = /^#progress=(\d{1,3},\d{1,3},\d{1,3},\d{1,3})$/.exec(location.hash);
    if (!match) return false;
    const values = match[1].split(",").map(Number);
    return values.every(n => n <= 100) ? values : false;
  }
  function retainage(earned, element) {
    return Math.round(earned * Number(element.dataset.retainage)) / 100;
  }
  function listenForProgressChanges(update) {
    window.addEventListener("hashchange", () => {
      // Ordinary section and skip links should preserve the current billing work.
      if (!location.hash || readProgress() !== null) update();
    });
  }
  const schedule = document.querySelector("[data-sov]");
  if (schedule) {
    const lines = Array.from(schedule.querySelectorAll("[data-scheduled]"));
    const inputs = lines.map((line) => line.querySelector("input"));
    const reset = schedule.querySelector("[data-sov-reset]");
    const status = schedule.querySelector("[data-sov-status]");
    const download = schedule.querySelector("[data-sov-download]");
    const review = schedule.querySelector("[data-sov-review]");
    function updateSchedule() {
      let earned = 0;
      const valid = inputs.every((input) => input.validity.valid);
      const edited = inputs.some(
        (input) => input.valueAsNumber !== Number(input.defaultValue),
      );
      lines.forEach((line, index) => {
        const input = inputs[index];
        const percent = input.valueAsNumber;
        const amount = (Number(line.dataset.scheduled) * percent) / 100;
        input.setAttribute("aria-invalid", String(!input.validity.valid));
        const meter = line.querySelector("progress");
        meter.value = input.validity.valid ? percent : 0;
        line.querySelector("[data-percent-readout]").textContent = input.validity
          .valid
          ? percent + "%"
          : "Incomplete";
        line.querySelector("[data-line-earned]").textContent = input.validity
          .valid
          ? dollars.format(amount)
          : "—";
        const balance = line.querySelector("[data-line-balance]");
        if (balance) balance.textContent = input.validity.valid
          ? dollars.format(Number(line.dataset.scheduled) - amount)
          : "—";
        earned += amount;
      });
      const held = retainage(earned, schedule);
      schedule.querySelector("[data-earned]").textContent = valid
        ? dollars.format(earned)
        : "—";
      schedule.querySelector("[data-held]").textContent = valid
        ? dollars.format(held)
        : "—";
      schedule.querySelector("[data-due]").textContent = valid
        ? dollars.format(earned - held)
        : "—";
      const state = !valid
        ? "Enter a whole number from 0 to 100 for each scope."
        : edited
          ? "Edited worksheet · current payment due " +
            dollars.format(earned - held)
          : "First draw · original field progress";
      if (status.textContent !== state) status.textContent = state;
      reset.hidden = !edited;
      printSample.disabled = !valid;
      download.disabled = !valid;
      review.disabled = !valid;
    }
    for (const input of inputs) {
      input.parentElement.hidden = false;
      input.addEventListener("input", updateSchedule);
    }
    schedule.querySelector("[data-edit-hint]").hidden = false;
    schedule.classList.add("sov-editable");
    download.parentElement.hidden = false;
    download.addEventListener("click", () => {
      const rows = [
        [
          "Foundry Commons - Draw 01",
          "Illustrative. Contract sum $652,800 with signed CO-001. Previous billing is $0.",
        ],
        [
          "Contract scope",
          "Scheduled value (USD)",
          "Complete (%)",
          "Earned (USD)",
        ],
      ];
      for (const [index, line] of lines.entries()) {
        const row = rows.length + 1;
        rows.push([
          line.querySelector('[role="rowheader"] strong').textContent,
          line.dataset.scheduled,
          inputs[index].valueAsNumber,
          `=B${row}*C${row}/100`,
        ]);
      }
      const lastLine = rows.length;
      const totalRow = lastLine + 1;
      const rate = Number(schedule.dataset.retainage);
      rows.push(
        ["Completed work", `=SUM(B3:B${lastLine})`, "", `=SUM(D3:D${lastLine})`],
        [`Retainage (${rate}%)`, "", "", `=ROUND(D${totalRow}*${rate}/100,2)`],
        ["Current payment due", "", "", `=D${totalRow}-D${totalRow + 1}`],
      );
      const csv = rows
        .map((row) =>
          row
            .map((cell) => '"' + String(cell).replaceAll('"', '""') + '"')
            .join(","),
        )
        .join("\r\n");
      downloadFile(
        new Blob(["\uFEFF", csv, "\r\n"], { type: "text/csv;charset=utf-8" }),
        "foundry-commons-schedule-of-values.csv",
      );
    });
    reset.addEventListener("click", () => {
      if (location.hash.startsWith("#progress")) history.replaceState(null, "", location.pathname + location.search);
      inputs.forEach((input) => {
        input.value = input.defaultValue;
      });
      updateSchedule();
      inputs[0].focus();
    });
    review.hidden = false;
    review.addEventListener("click", () => {
      if (inputs.every(input => input.validity.valid)) {
        location.assign(review.dataset.sovReview + "#progress=" + inputs.map(input => input.valueAsNumber).join(","));
      }
    });
    function loadWorksheet() {
      const carried = readProgress();
      inputs.forEach((input, i) => {
        input.value = carried === null ? input.defaultValue : carried ? carried[i] : "";
      });
      updateSchedule();
    }
    listenForProgressChanges(loadWorksheet);
    loadWorksheet();
  }
  const application = document.querySelector("[data-draw]");
  if (application) {
    const lines = Array.from(application.querySelectorAll("[data-draw-line]"));
    const layout = application.querySelector(".sample-layout");
    const error = application.querySelector("[data-draw-error]");
    const edit = application.querySelector("[data-edit-worksheet]");
    const approve = application.querySelector("[data-approve-draw]");
    const original = application.querySelector("[data-original-draw]");
    const word = application.querySelector("[data-draw-word]");
    const status = application.querySelector("[data-draw-status]");
    const label = application.querySelector("[data-draw-origin]");
    const note = application.querySelector("[data-review-note]");
    const source = application.querySelector(".sample-source");
    const jump = document.querySelector("[data-scroll-review]");
    const sample = {label:label.textContent, note:note.textContent, word:word.href, source:source.href, worksheet:edit.href};
    let reviewedFile;
    let wordValues;
    jump.addEventListener("click", () => application.querySelector("#accounting-review").focus());

    function renderApplication() {
      if (reviewedFile) URL.revokeObjectURL(reviewedFile);
      reviewedFile = null;
      wordValues = null;
      word.removeAttribute("href");
      const carried = readProgress();
      const invalid = carried === false;
      layout.hidden = invalid;
      error.hidden = !invalid;
      jump.hidden = invalid;
      printSample.disabled = invalid || carried !== null;
      if (invalid) return;
      const fromWorksheet = carried !== null;
      const progress = carried || lines.map(line => Number(line.dataset.original));
      wordValues = {};
      let earned = 0;
      let contract = 0;
      lines.forEach((line, i) => {
        const scheduled = Number(line.dataset.scheduled);
        const amount = scheduled * progress[i] / 100;
        earned += amount;
        contract += scheduled;
        wordValues["progress" + i] = progress[i] + "%";
        wordValues["line" + i] = dollars.format(amount);
        line.querySelector("[data-line-percent]").textContent = wordValues["progress" + i];
        line.querySelector("[data-line-value]").textContent = wordValues["line" + i];
        line.querySelector("progress").value = progress[i];
        const lineBalance = line.querySelector("[data-line-balance]");
        if (lineBalance) lineBalance.textContent = dollars.format(scheduled - amount);
      });
      const held = retainage(earned, application);
      for (const [key, amount] of Object.entries({contract, earned, held, previous:0, due:earned-held, balance:contract-earned+held})) {
        wordValues[key] = dollars.format(amount);
        const cell = application.querySelector('[data-bill-value="' + key + '"]');
        if (cell) cell.textContent = wordValues[key];
      }
      application.querySelectorAll("[data-bill-mirror]").forEach(cell => {
        if (wordValues[cell.dataset.billMirror]) cell.textContent = wordValues[cell.dataset.billMirror];
      });
      edit.href = sample.worksheet + (fromWorksheet ? location.hash : "");
      source.href = sample.source + (fromWorksheet ? location.hash : "");
      source.textContent = source.href.replace(/^https:\/\//, "");
      label.textContent = fromWorksheet ? "Worksheet draft · Accounting review pending" : sample.label;
      note.textContent = fromWorksheet ? "Compare the four progress entries to the field record. Check retainage and the pending change before preparing the owner’s copy." : sample.note;
      printSample.textContent = fromWorksheet ? "Print reviewed application" : "Print sample";
      approve.hidden = !fromWorksheet;
      original.hidden = !fromWorksheet;
      word.hidden = fromWorksheet;
      status.textContent = "";
      if (!fromWorksheet) {
        word.href = sample.word;
        word.download = "foundry-commons-application-01.rtf";
      }
    }
    approve.addEventListener("click", () => {
      if (!wordValues || approve.hidden) return;
      wordValues.origin = "Reviewed sample / Application 01 / Base contract";
      const master = application.querySelector("[data-draw-master]").content.textContent;
      const documentText = master.replace(/@@(\w+)@@/g, (_, field) => wordValues[field]);
      reviewedFile = URL.createObjectURL(new Blob([documentText], {type:"application/rtf"}));
      label.textContent = "Reviewed sample · Accounting approved the worksheet amounts";
      word.href = reviewedFile;
      word.download = "foundry-commons-reviewed-application-01.rtf";
      word.hidden = false;
      approve.hidden = true;
      printSample.disabled = false;
      status.textContent = "Owner copy ready. The reviewed amount due is " + wordValues.due + ".";
      word.focus();
    });
    listenForProgressChanges(renderApplication);
    renderApplication();
  }
})();
