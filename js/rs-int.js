// /integrations directory: category filter, search by name, and deep links (#accounting, #provider-sage).
// Without JavaScript every tool shows and the filter bar stays hidden.
(() => {
  const root = document.querySelector("[data-int]");
  if (!root) return;
  const bar = root.querySelector("[data-int-bar]");
  const search = root.querySelector("[data-int-search]");
  const buttons = [...root.querySelectorAll("[data-int-filter]")];
  const cards = [...root.querySelectorAll(".rs-int-card")];
  const count = root.querySelector("[data-int-count]");
  const empty = root.querySelector("[data-int-empty]");
  const plan = root.querySelector("[data-int-plan]");
  const groups = new Set(buttons.map((b) => b.dataset.intFilter));
  let filter = "all";
  const subs = [...root.querySelectorAll(".rs-int-sub > span")].map((span) => {
    span.dataset.total = span.textContent;
    const inPlan = plan && plan.contains(span);
    return [span, cards.filter((card) => (plan ? plan.contains(card) : false) === inPlan)];
  });
  bar.hidden = false;

  function apply() {
    const words = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const card of cards) {
      const text = card.dataset.text;
      const here = (filter === "all" || card.dataset.cat === filter) && words.every((w) => text.includes(w));
      card.hidden = !here;
      shown += here;
    }
    for (const b of buttons) {
      const on = b.dataset.intFilter === filter;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", String(on));
    }
    const label = filter === "all" ? "" : " in " + buttons.find((b) => b.dataset.intFilter === filter).firstChild.textContent.trim();
    count.textContent = shown === cards.length ? "" : `${shown} of ${cards.length} tools${label}`;
    empty.hidden = shown > 0;
    // Group headings count what the filter shows: "6 of 18 Live or Import" while filtered, the plain total otherwise.
    for (const [span, list] of subs) {
      const on = list.filter((card) => !card.hidden).length;
      span.textContent = on === list.length ? span.dataset.total : `${on} of ${span.dataset.total}`;
    }
    // A search or a category filter shows its Planned matches too: open the roadmap list when it has one.
    if (plan && (words.length || filter !== "all") && plan.querySelector(".rs-int-card:not([hidden])")) plan.open = true;
  }

  function fromHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (groups.has(id) && id !== "all") {
      filter = id;
      search.value = "";
      apply();
      root.scrollIntoView({ block: "start" });
      return;
    }
    const card = id && cards.find((c) => c.id === id);
    if (card) {
      filter = "all";
      search.value = "";
      apply();
      // A Planned tool sits in the collapsed roadmap list: open the list, then the tool, then bring it into view.
      if (plan && plan.contains(card)) plan.open = true;
      card.querySelector("details").open = true;
      card.classList.add("rs-int-hit");
      card.scrollIntoView({ block: "center" });
    }
  }

  buttons.forEach((b) =>
    b.addEventListener("click", () => {
      filter = b.dataset.intFilter;
      apply();
    }),
  );
  search.addEventListener("input", apply);
  search.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      search.value = "";
      apply();
    }
  });
  window.addEventListener("hashchange", fromHash);
  apply();
  fromHash();
})();
