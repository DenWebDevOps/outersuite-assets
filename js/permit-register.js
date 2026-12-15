(() => {
  const register = document.querySelector(".permit-register");
  const filters = register.querySelector("[data-permit-filters]");
  const filterButtons = filters.querySelectorAll("button");
  const rows = register.querySelectorAll("[data-kind]");
  filters.hidden = false;
  for (const button of filterButtons) {
    button.addEventListener("click", () => {
      const kind = button.dataset.filter;
      for (const item of filterButtons) item.setAttribute("aria-pressed", String(item === button));
      let count = 0;
      for (const row of rows) {
        row.hidden = kind !== "all" && row.dataset.kind !== kind;
        if (!row.hidden) count++;
      }
      register.querySelector("[data-permit-count]").textContent = kind === "all"
        ? "3 permits · 2 inspections"
        : count + (kind === "permit" ? " permits shown" : " inspections shown");
    });
  }

  const packet = document.querySelector("[data-permit-review]");
  const editor = packet.querySelector("[data-draft-editor]");
  const result = packet.querySelector("[data-permit-result]");
  const response = editor.querySelector("textarea");
  const decisions = result.querySelectorAll("[data-permit-decision]");
  let reviewedBrief = "";
  packet.querySelector("[data-draft-static]").hidden = true;
  editor.hidden = false;
  response.addEventListener("input", () => response.setCustomValidity(""));

  for (const button of editor.querySelectorAll("[data-review-choice]")) {
    button.addEventListener("click", () => {
      const choice = button.dataset.reviewChoice;
      const wording = response.value.trim();
      if (choice === "ready" && !wording) {
        response.setCustomValidity("Add the response for the coordinator to submit.");
        response.reportValidity();
        return;
      }
      const panel = result.querySelector('[data-permit-decision="' + choice + '"]');
      const reviewed = wording || "Awaiting a revised response.";
      panel.querySelector("[data-reviewed-response]").textContent = reviewed;
      reviewedBrief = panel.querySelector("template").content.textContent.replace("@@RESPONSE@@", () => reviewed);
      for (const decision of decisions) decision.hidden = decision !== panel;
      editor.hidden = true;
      result.hidden = false;
      panel.querySelector("h4").focus();
    });
  }
  packet.querySelector("[data-permit-download]").addEventListener("click", () => {
    downloadFile(new Blob([reviewedBrief], {type:"text/plain;charset=utf-8"}), "riverside-roof-c-handoff.txt");
  });
  packet.querySelector("[data-permit-edit]").addEventListener("click", () => {
    reviewedBrief = "";
    result.hidden = true;
    editor.hidden = false;
    response.focus();
  });
})();
