const menu = document.querySelector(".menu");
const printSample = document.querySelector("[data-print-sample]");
if (printSample) {
  printSample.hidden = false;
  printSample.addEventListener("click", () => window.print());
}
const nav = document.getElementById("main-nav");
function downloadFile(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function openLinkedJobExample() {
  const target = document.getElementById(location.hash.slice(1));
  if (target && target.matches("details.job-example, details.estimate-line")) {
    target.open = true;
    target.scrollIntoView({ block: "start", behavior: "instant" });
  }
  const evidence = target?.closest(".access-evidence details");
  if (evidence) {
    evidence.open = true;
    target.scrollIntoView({ block: "start", behavior: "instant" });
  }
}
openLinkedJobExample();
window.addEventListener("hashchange", openLinkedJobExample);
const solutions = document.querySelector("[data-solutions]");
if (solutions) {
  const list = solutions.querySelector(".solution-nav");
  const tabs = [...list.querySelectorAll("a")];
  const panels = tabs.map((tab) => document.getElementById(tab.hash.slice(1)));
  list.setAttribute("role", "tablist");
  function showSolution(index) {
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
  }
  function openTab(index) {
    const hash = tabs[index].hash;
    if (location.hash !== hash) history.pushState(null, "", hash);
    showSolution(index);
  }
  function readSolution() {
    const index = tabs.findIndex((tab) => tab.hash === location.hash);
    showSolution(index < 0 ? 0 : index);
    if (index >= 0 && solutions.hasAttribute("data-scroll-to-panel")) {
      requestAnimationFrame(() => {
        if (!panels[index].hidden && location.hash === tabs[index].hash) {
          panels[index].scrollIntoView({ block: "start", behavior: "instant" });
        }
      });
    }
  }
  tabs.forEach((tab, i) => {
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panels[i].id);
    panels[i].setAttribute("role", "tabpanel");
    panels[i].setAttribute("aria-labelledby", tab.id);
    panels[i].tabIndex = 0;
    tab.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
        return;
      event.preventDefault();
      openTab(i);
    });
    tab.addEventListener("keydown", (event) => {
      const next = {
        ArrowLeft: (i + tabs.length - 1) % tabs.length,
        ArrowRight: (i + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      }[event.key];
      if (event.key === " ") {
        event.preventDefault();
        openTab(i);
        return;
      }
      if (next === undefined) return;
      event.preventDefault();
      tabs[next].focus();
      openTab(next);
    });
  });
  window.addEventListener("hashchange", readSolution);
  readSolution();
}
const megaMenus = [...nav.querySelectorAll("details.mega, .platform-disclosure")];
const platformMenu = megaMenus[0];
const openMega = () => megaMenus.find(item => item.open);
const closeMega = except => megaMenus.forEach(item => { if (item !== except) item.open = false; });
const navToggle = platformMenu?.querySelector("summary") || nav.querySelector("a");
const mobileNavigation = window.matchMedia("(max-width: 780px)");
function setMenu(open) {
  nav.classList.toggle("open", open);
  if (!open) closeMega();
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute(
    "aria-label",
    open ? "Close navigation" : "Open navigation",
  );
}
menu.addEventListener("click", () => {
  const open = !nav.classList.contains("open");
  setMenu(open);
  if (open) navToggle.focus({preventScroll:true});
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const shown = openMega();
  if (shown) {
    shown.open = false;
    shown.querySelector("summary").focus({preventScroll:true});
  } else if (nav.classList.contains("open")) {
    setMenu(false);
    menu.focus({preventScroll:true});
  }
});
function dismissNavigation(target) {
  const shown = openMega();
  if (shown && !shown.contains(target)) shown.open = false;
  if (!nav.contains(target) && !menu.contains(target) && nav.classList.contains("open")) setMenu(false);
}
// One mega-menu open at a time. With a mouse on a wide screen they also open on hover.
const hoverNavigation = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 781px)");
for (const item of megaMenus) {
  let timer;
  item.addEventListener("toggle", () => { if (item.open) closeMega(item); });
  // A mouse click on a menu the pointer already opened keeps it open.
  item.querySelector("summary").addEventListener("click", event => {
    if (hoverNavigation.matches && item.open && event.detail > 0) event.preventDefault();
  });
  item.addEventListener("pointerenter", () => {
    if (!hoverNavigation.matches) return;
    clearTimeout(timer);
    timer = setTimeout(() => { item.open = true; }, 90);
  });
  item.addEventListener("pointerleave", () => {
    if (!hoverNavigation.matches) return;
    clearTimeout(timer);
    timer = setTimeout(() => { if (!item.contains(document.activeElement)) item.open = false; }, 220);
  });
}
document.addEventListener("click", event => dismissNavigation(event.target));
document.addEventListener("focusin", event => dismissNavigation(event.target));
mobileNavigation.addEventListener("change", () => {
  const wasInNav = nav.contains(document.activeElement) || menu === document.activeElement;
  setMenu(false);
  if (wasInNav) (mobileNavigation.matches ? menu : navToggle).focus({preventScroll:true});
});
window.addEventListener("pageshow", event => {
  if (event.persisted) {
    const wasInNav = nav.contains(document.activeElement);
    setMenu(false);
    if (wasInNav) (mobileNavigation.matches ? menu : navToggle).focus({preventScroll:true});
  }
});

const dialog = document.getElementById("image-dialog");
const preview = dialog.querySelector(".image-viewport");
// The preview <img> is created on first use, so no page carries an image with no source.
const previewImage = document.createElement("img");
previewImage.id = "dialog-image";
previewImage.draggable = false;
const sizeButtons = [...dialog.querySelectorAll("[data-image-size]")];
let previewTrigger;
function setPreviewSize(size) {
  dialog.dataset.size = size;
  for (const button of sizeButtons) {
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.imageSize === size),
    );
  }
  preview.scrollTo(0, 0);
}
for (const button of sizeButtons) {
  button.addEventListener("click", () =>
    setPreviewSize(button.dataset.imageSize),
  );
}
document.querySelectorAll("[data-image]").forEach((button) =>
  button.addEventListener("click", (event) => {
    if (button instanceof HTMLAnchorElement) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
        return;
      event.preventDefault();
    }
    previewTrigger = button;
    previewImage.src = button.dataset.image;
    previewImage.alt = button.dataset.title;
    if (!previewImage.isConnected) preview.append(previewImage);
    document.getElementById("dialog-title").textContent = button.dataset.title;
    dialog.showModal();
    const zoomIn =
      matchMedia("(max-width: 640px)").matches && !button.closest(".doc-art");
    setPreviewSize(zoomIn ? "half" : "fit");
  }),
);
dialog.addEventListener("close", () =>
  previewTrigger?.focus({ preventScroll: true }),
);
dialog
  .querySelector("[data-close]")
  .addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
let drag;
preview.addEventListener("pointerdown", (event) => {
  if (
    dialog.dataset.size === "fit" ||
    event.pointerType !== "mouse" ||
    event.button !== 0
  )
    return;
  drag = {
    x: event.clientX,
    y: event.clientY,
    left: preview.scrollLeft,
    top: preview.scrollTop,
  };
  preview.setPointerCapture(event.pointerId);
});
preview.addEventListener("pointermove", (event) => {
  if (drag && preview.hasPointerCapture(event.pointerId)) {
    preview.scrollTo(
      drag.left + drag.x - event.clientX,
      drag.top + drag.y - event.clientY,
    );
  }
});
preview.addEventListener("lostpointercapture", () => {
  drag = undefined;
});

document.querySelectorAll("[data-tour]").forEach((tour) => {
  const tabs = [...tour.querySelectorAll("[role=tab]")];
  const panel = tour.querySelector("[role=tabpanel]");
  const button = tour.querySelector("[data-image]");
  function activate(tab) {
    for (const item of tabs) {
      item.setAttribute("aria-selected", String(item === tab));
      item.tabIndex = item === tab ? 0 : -1;
    }
    panel.setAttribute("aria-labelledby", tab.id);
    const img = button.querySelector("img");
    if (tab.dataset.srcset) img.srcset = tab.dataset.srcset;
    else img.removeAttribute("srcset");
    img.src = button.dataset.image = tab.dataset.src;
    img.alt = button.dataset.title = tab.dataset.alt;
    for (const caption of tour.querySelectorAll("[data-screen-caption]")) {
      caption.hidden = caption.dataset.screenCaption !== tab.dataset.caption;
    }
    if (tab.dataset.detail) {
      for (const detail of tour.querySelectorAll(".ws-feature-copy")) detail.hidden = detail.id !== tab.dataset.detail;
      tour.querySelector("[data-ws-caption]").textContent = tab.dataset.alt;
      let live = false;
      for (const frame of tour.querySelectorAll("[data-ws-frame]")) {
        frame.hidden = frame.dataset.wsFrame !== tab.id;
        if (!frame.hidden) live = true;
      }
      button.hidden = live;
    }
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activate(tab));
    tab.addEventListener("keydown", (event) => {
      const indexes = {
        ArrowLeft: index - 1,
        ArrowRight: index + 1,
        Home: 0,
        End: tabs.length - 1,
      };
      if (tab.closest('[aria-orientation="vertical"]')) {
        indexes.ArrowUp = index - 1;
        indexes.ArrowDown = index + 1;
      }
      if (!(event.key in indexes)) return;
      event.preventDefault();
      const focus = tabs[(indexes[event.key] + tabs.length) % tabs.length];
      activate(focus);
      focus.focus();
    });
  });
});
document.querySelectorAll("[data-ws-explorer]").forEach((explorer) => {
  const groups = [...explorer.querySelectorAll("[data-ws-group]")];
  if (groups.length < 2) return;
  const choices = [...explorer.querySelectorAll("[data-ws-link]")];
  function show(key) {
    for (const group of groups) group.hidden = group.dataset.wsGroup !== key;
    for (const choice of choices) {
      if (choice.dataset.wsLink === key) choice.setAttribute("aria-current", "true");
      else choice.removeAttribute("aria-current");
    }
  }
  function readLocation() {
    const requested = groups.find((group) => "#" + group.id === location.hash);
    show(requested ? requested.dataset.wsGroup : "sales");
  }
  choices.forEach((choice) => choice.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const key = choice.dataset.wsLink;
    const hash = "#workspace-" + key;
    if (location.hash !== hash) history.pushState(null, "", hash);
    show(key);
  }));
  window.addEventListener("hashchange", readLocation);
  window.addEventListener("popstate", readLocation);
  readLocation();
});
document.querySelectorAll("[data-steps]").forEach((group) => {
  const buttons = [...group.querySelectorAll("[data-step]")];
  const panels = [...group.querySelectorAll("[data-step-panel]")];
  function select(index) {
    buttons.forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.step === index)),
    );
    panels.forEach((p) => {
      p.hidden = p.dataset.stepPanel !== index;
    });
  }
  for (const button of buttons)
    button.addEventListener("click", () => select(button.dataset.step));
  select("0");
});
document.querySelectorAll("[data-finder]").forEach((group) => {
  const input = group.querySelector("input");
  const filters = [...group.querySelectorAll("[data-filter]")];
  const categorySelect = group.querySelector("[data-category-select]");
  const cards = [...group.querySelectorAll("[data-category]")];
  let selected = "all";
  function update() {
    const term = input.value.trim().toLocaleLowerCase();
    let visible = 0;
    for (const card of cards) {
      card.hidden =
        (selected !== "all" && card.dataset.category !== selected) ||
        !card.textContent.toLocaleLowerCase().includes(term);
      if (!card.hidden) visible++;
    }
    filters.forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.filter === selected)),
    );
    if (categorySelect) categorySelect.value = selected;
    group.querySelector(".empty").hidden = visible !== 0;
    group.querySelector("[data-count]").textContent =
      visible + " " + (visible === 1 ? "result" : "results");
  }
  function fromLocation() {
    const hash = location.hash.slice(1);
    const provider = document.getElementById(hash);
    if (
      provider?.matches("details.integration-row") &&
      group.contains(provider)
    ) {
      input.value = "";
      selected = provider.dataset.category;
      provider.open = true;
      update();
      provider.scrollIntoView({ block: "start", behavior: "instant" });
      return;
    }
    selected = filters.some((b) => b.dataset.filter === hash) ? hash : "all";
    update();
  }
  function selectCategory(value) {
    selected = value;
    const url = new URL(location.href);
    url.hash = selected === "all" ? "" : selected;
    history.replaceState(null, "", url);
    update();
  }
  for (const button of filters)
    button.addEventListener("click", () =>
      selectCategory(button.dataset.filter),
    );
  categorySelect?.addEventListener("change", () =>
    selectCategory(categorySelect.value),
  );
  input.addEventListener("input", update);
  for (const quick of group.querySelectorAll("[data-search]"))
    quick.addEventListener("click", () => {
      input.value = input.value === quick.dataset.search ? "" : quick.dataset.search;
      update();
    });
  window.addEventListener("hashchange", fromLocation);
  fromLocation();
});
// Contractor network ---------------------------------------------------------
// Profiles live at /network/<state>/<company>. Cards here match network.row_card in network.py.
const nw = {
  el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  },
  title: (text) => (text === "hvac" ? "HVAC" : text.replace(/\b[a-z]/g, (letter) => letter.toUpperCase())),
  // Trade names in sentence case ("Fire protection", "HVAC"), as trade_icons.label writes them in the HTML.
  trade: (text) => (text === "hvac" ? "HVAC" : text.charAt(0).toUpperCase() + text.slice(1)),
  slug: (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""),
  firms: { architects: "architecture firm", engineers: "engineering firm", designers: "design firm" },
  // "roofing contractor", "general contractor", "architecture firm"
  kind(trade) {
    if (nw.firms[trade]) return nw.firms[trade];
    if (trade === "general contracting") return "general contractor";
    return (trade === "hvac" ? "HVAC" : trade) + " contractor";
  },
  noun: (trade) => (nw.firms[trade] ? "firm" : "contractor"),
  article: (word) => (/^[aeiou]/i.test(word) ? "an" : "a"),
  initials(name) {
    const skip = ["the", "of", "and", "llc", "inc", "co"];
    const words = name.split(/[^A-Za-z0-9]+/).filter((w) => w && !skip.includes(w.toLowerCase()));
    if (!words.length) return "?";
    return (words[0][0] + (words.length > 1 ? words[1][0] : words[0].slice(1, 2))).toUpperCase();
  },
  logo(name, trade, art, big) {
    if (art) {
      const frame = nw.el("span", "nw-logo img" + (big ? " big" : ""));
      const picture = document.createElement("img");
      picture.src = "/assets/network/logos/" + art + ".png";
      picture.alt = "";
      picture.width = picture.height = big ? 84 : 44;
      picture.decoding = "async";
      let tone = 0;
      for (const letter of trade) tone += letter.charCodeAt(0);
      frame.dataset.i = nw.initials(name);
      frame.dataset.t = String(tone % 6);
      picture.addEventListener("error", () => nw.monogram(frame), { once: true });
      frame.append(picture);
      return frame;
    }
    let tone = 0;
    for (const letter of trade) tone += letter.charCodeAt(0);
    const mark = nw.el("b", "nw-logo t" + (tone % 6) + (big ? " big" : ""), nw.initials(name));
    mark.setAttribute("aria-hidden", "true");
    return mark;
  },
  // A logo that fails to load becomes the initials monogram, at the same size.
  monogram(frame) {
    if (!frame.isConnected && !frame.parentNode) return;
    const mark = nw.el("b", "nw-logo t" + (frame.dataset.t || "0") + (frame.classList.contains("big") ? " big" : ""), frame.dataset.i || "?");
    mark.setAttribute("aria-hidden", "true");
    frame.replaceWith(mark);
  },
  lock() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 16 16");
    svg.setAttribute("width", "12");
    svg.setAttribute("height", "12");
    svg.setAttribute("aria-hidden", "true");
    const box = document.createElementNS(ns, "rect");
    for (const [k, v] of Object.entries({ x: 3, y: 7, width: 10, height: 7, rx: 1.5 })) box.setAttribute(k, v);
    const loop = document.createElementNS(ns, "path");
    loop.setAttribute("d", "M5.5 7V5a2.5 2.5 0 0 1 5 0v2");
    svg.append(box, loop);
    return svg;
  },
  // o: name, place, website, trade, others, featured, path, bid, art
  card(o, compact) {
    const card = nw.el("article", "nw-card" + (o.featured ? " is-featured" : "") + (compact ? " sm" : ""));
    const who = nw.el("div", "nw-card-who");
    const heading = nw.el("h3");
    const name = nw.el("a", "nw-card-name", o.name);
    name.href = o.path;
    heading.append(name);
    const where = nw.el("p", "nw-card-where", o.place);
    if (o.website) where.append(" · ", nw.el("span", "nw-site", o.website));
    const trades = nw.el("p", "nw-card-trade");
    trades.append(nw.el("span", "nw-badge", nw.trade(o.trade)));
    const others = (o.others || []).filter((t) => t && t !== o.trade).map(nw.trade);
    if (others.length)
      trades.append(nw.el("span", "nw-also", "Also " + others.slice(0, 3).join(", ") + (others.length > 3 ? " +" + (others.length - 3) : "")));
    who.append(heading, where, trades);
    if (!compact) {
      const flags = nw.el("ul", "nw-flags");
      if (o.featured) {
        const spot = nw.el("li", "feat", "Spotlight");
        spot.title = "Picked by OuterSuite editors from the company website. Not a rating, a review or an endorsement.";
        flags.append(spot);
      }
      flags.append(nw.el("li", "", o.featured ? "Listed from its public website" : "Listed from public records"));
      who.append(flags);
    }
    card.append(nw.logo(o.name, o.trade, o.art), who);
    if (!compact) {
      const add = nw.el("a", "nw-add", "Add to bid list");
      add.href = o.bid;
      card.append(add);
    }
    return card;
  },
  list: (text) => (text ? text.split(";") : []),
  // A state data row: key, name, website, city, trade, others, size, logo, markets, featured, about, head office, states, services,
  // canonical profile (a Spotlight company's head office profile, when this row is one of its other states).
  fromRow(row, code, slug) {
    const ref = slug + "/" + row[0];
    return {
      name: row[1], website: row[2], trade: row[4], others: nw.list(row[5]), featured: !!row[9],
      place: row[15] || (row[3] ? row[3] + ", " : "") + code,
      path: "/network/" + (row[14] || ref),
      bid: "/network/bid-list?c=" + ref,
      art: row[7] ? code.toLowerCase() + "-" + row[0] : "",
    };
  },
  // A search shard row: name, city, trade, key, logo, others, other markets, featured, website, canonical profile.
  fromShard(row, state) {
    const ref = state[1] + "/" + row[3];
    return {
      name: row[0], website: row[8] || "", trade: row[2], others: nw.list(row[5]), featured: !!row[7],
      place: row[10] || (row[1] ? row[1] + ", " : "") + state[0],
      path: "/network/" + (row[9] || ref),
      bid: "/network/bid-list?c=" + ref,
      art: row[4] ? state[0].toLowerCase() + "-" + row[3] : "",
    };
  },
  count: (n, word = "listing") => n.toLocaleString("en-US") + " " + word + (n === 1 ? "" : "s"),
  // site.write's title suffix rule, so a page titled in the browser reads like one titled in the HTML.
  suffix(title) {
    return title + " | OuterSuite";
  },
  setHead(title, description, path) {
    document.title = nw.suffix(title);
    const set = (selector, attr, value) => document.querySelector(selector)?.setAttribute(attr, value);
    set('meta[name="description"]', "content", description);
    set('meta[property="og:title"]', "content", document.title);
    set('meta[property="og:description"]', "content", description);
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical && path) {
      // The profile shell is served at every profile address and carries no canonical of its own: each profile names itself.
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      canonical.href = location.origin + path;
      document.head.append(canonical);
    }
    if (canonical && path) {
      const url = new URL(canonical.href);
      url.pathname = path;
      url.search = "";
      canonical.href = url.href;
      set('meta[property="og:url"]', "content", url.href);
    }
  },
};
// Search data: /network/search/index.json names each state, the states every city is in and the trades;
// one file per state holds its rows in rank order. A search that names a city or a state loads only those files.
const nwData = {
  base: "/network/search/",
  index: null,
  loading: null,
  shards: new Map(),
  getIndex() {
    return (this.loading ??= fetch(this.base + "index.json")
      .then((response) => response.json())
      .then((data) => (this.index = data))
      .catch(() => null));
  },
  getShard(state) {
    if (!this.shards.has(state[1]))
      this.shards.set(
        state[1],
        fetch(this.base + state[1] + ".json")
          .then((response) => response.json())
          .then((rows) =>
            rows.map((row, rank) => ({
              row,
              state,
              score: rank / rows.length,
              text: [row[0], row[1], row[2], row[5], row[6] || "", state[2], state[0]].join(" ").toLocaleLowerCase(),
            })),
          )
          .catch(() => []),
      );
    return this.shards.get(state[1]);
  },
  words: (text) =>
    text.trim().toLocaleLowerCase().replace(/[,.]/g, " ").split(/\s+/).filter((word) => word && !["in", "near", "and", "the"].includes(word)),
  // The states a search names (by state name or city); otherwise every state, largest first.
  targets(words) {
    const named = new Set();
    const text = " " + words.join(" ") + " ";
    for (const state of this.index.states) if (text.includes(" " + state[2].toLocaleLowerCase() + " ")) named.add(state[0]);
    for (let size = 3; size >= 1; size--)
      for (let i = 0; i + size <= words.length; i++) {
        const place = this.index.cities[words.slice(i, i + size).join(" ")];
        if (place) place.forEach((code) => named.add(code));
      }
    return named.size ? this.index.states.filter((state) => named.has(state[0])) : this.index.states;
  },
  // A company listed in many states shows once, at its best match: every row of one company carries its head office
  // profile (row[9]), and the head office row is that profile itself.
  unique(found) {
    const seen = new Set();
    return found.filter(({ row, state }) => {
      const key = row[9] || state[1] + "/" + row[3];
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  },
  // Trade match ranks first: a company whose main trade is a word searched for comes before one that only lists it, and
  // a Spotlight profile leads only among companies that match the same way (a general contractor never outranks roofers
  // in a roofing search).
  boost: (item, words) => item.score - (words.some((word) => item.row[2].includes(word)) ? 2 : 0) - (item.row[7] ? 1 : 0),
};
// The hero search on /network: suggestions under the box as you type; Enter or the button opens /network/search.
document.querySelectorAll("[data-network-search]").forEach((group) => {
  const input = group.querySelector("input");
  const results = group.querySelector("[data-network-results]");
  const count = group.querySelector("[data-network-count]");
  const all = group.querySelector("[data-network-all]");
  let version = 0;
  function show(found, done, words) {
    // Companies headquartered in the state they are found in come first; a Spotlight listed outside its head office state follows.
    found.sort((a, b) => !!a.row[10] - !!b.row[10] || a.score - b.score);
    found = nwData.unique(found);
    results.replaceChildren(...found.slice(0, 8).map(({ row, state }) => nw.card(nw.fromShard(row, state), true)));
    count.textContent = found.length
      ? nw.count(found.length) + (found.length > 8 ? ", showing the best 8" : "") + (done ? "" : ". Still searching")
      : done
        ? "No listings match. Try a trade, a city or a shorter company name."
        : "Searching";
    all.hidden = !found.length;
    all.href = "/network/search?q=" + encodeURIComponent(words.join(" "));
    all.textContent = "See all " + nw.count(found.length) + ", with filters";
  }
  async function update() {
    const words = nwData.words(input.value);
    const mine = ++version;
    group.classList.toggle("is-open", words.length > 0);
    if (!words.length) {
      results.replaceChildren();
      count.textContent = "";
      all.hidden = true;
      return;
    }
    await nwData.getIndex();
    if (mine !== version) return;
    if (!nwData.index) {
      count.textContent = "Search is unavailable. Pick a trade or a state below.";
      return;
    }
    const found = [];
    const wanted = nwData.targets(words);
    let left = wanted.length;
    show(found, false, words);
    await Promise.all(
      wanted.map((state) =>
        nwData.getShard(state).then((rows) => {
          if (mine !== version) return;
          for (const item of rows)
            if (words.every((word) => item.text.includes(word))) found.push({ ...item, score: nwData.boost(item, words) });
          left -= 1;
          show(found, left === 0, words);
        }),
      ),
    );
  }
  let timer;
  document.addEventListener("click", (event) => {
    if (!group.contains(event.target)) group.classList.remove("is-open");
  });
  group.addEventListener("keydown", (event) => {
    if (event.key === "Escape") group.classList.remove("is-open");
  });
  input.addEventListener("focus", () => group.classList.toggle("is-open", input.value.trim().length > 0));
  input.addEventListener("focus", () => nwData.getIndex(), { once: true });
  input.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(update, 180);
  });
  for (const quick of document.querySelectorAll("[data-network-term]"))
    quick.addEventListener("click", (event) => {
      event.preventDefault();
      input.value = quick.dataset.networkTerm;
      update();
      group.scrollIntoView({ block: "center" });
    });
});
// /network/search: results with filters, sorting and pages. Every setting is in the address, so a search can be shared.
document.querySelectorAll("[data-nw-search]").forEach((root) => {
  const form = root.querySelector(".nw-searchform");
  const input = form.querySelector("input");
  const filters = root.querySelector("[data-nw-filters]");
  const list = root.querySelector("[data-nw-results]");
  const count = root.querySelector("[data-nw-count]");
  const empty = root.querySelector("[data-nw-empty]");
  const pager = root.querySelector("[data-nw-pager]");
  const heading = document.querySelector("[data-nw-heading]");
  const cities = root.querySelector("#nw-city-list");
  const start = root.querySelector("[data-nw-start]");
  const head = root.querySelector("[data-nw-head]");
  const lead = document.querySelector("[data-nw-lead]");
  const intro = lead ? lead.textContent : "";
  // Phones: results first, and the filters behind a "Filters (n)" button that opens them above the results.
  const toggle = root.querySelector("[data-nw-ftoggle]");
  const tally = root.querySelector("[data-nw-fcount]");
  if (toggle) {
    toggle.hidden = false;
    root.classList.add("has-ftoggle");
    toggle.addEventListener("click", () => {
      const open = !filters.classList.contains("is-open");
      filters.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    });
  }
  const countFilters = (state) => {
    const n = ["trade", "state", "city", "web"].filter((key) => state[key]).length;
    if (tally) tally.textContent = n ? "(" + n + ")" : "";
  };
  // Before a search the page shows how search works, popular trades and states, and a few listings.
  const idle = (on) => {
    if (start) start.hidden = !on;
    if (head) head.hidden = on;
    list.hidden = on;
  };
  const size = 20;
  const keys = ["q", "trade", "state", "city", "web", "sort", "page", "by"];
  let version = 0;
  let found = [];
  let elsewhere = 0;
  let nameHint = "";
  // A company name comes before a place: "apex contracting" is Apex Contracting Group, not "contracting" in Apex, NC.
  // The name index (nwNames) gives the states of every listing whose name starts with what was typed, or null.
  const flat = (text) => " " + text.toLocaleLowerCase().replace(/[^a-z0-9]+/g, " ").trim() + " ";
  async function nameStates(q) {
    const words = nwData.words(q);
    if (!words.length) return null;
    await nwNames.getIndex();
    const key = nwNames.index ? words.map((word) => nwNames.key(word)).find(Boolean) : null;
    if (!key) return null;
    const typed = flat(words.join(" ")).trimEnd();
    const rows = (await nwNames.get(key)).filter((row) => flat(row[0]).startsWith(typed));
    return rows.length ? new Set(rows.map((row) => row[4])) : null;
  }
  const read = () => {
    const params = new URLSearchParams(location.search);
    return Object.fromEntries(keys.map((key) => [key, (params.get(key) || "").trim()]));
  };
  const write = (state, push) => {
    const params = new URLSearchParams();
    for (const key of keys) if (state[key] && !(key === "page" && state.page === "1")) params.set(key, state[key]);
    const url = location.pathname + (params.size ? "?" + params : "");
    if (url !== location.pathname + location.search) history[push ? "pushState" : "replaceState"](null, "", url);
  };
  // After "roofing denver" is read into Trade, City and State, the box keeps what was typed; the text search runs on
  // what is left (input.dataset.rest). Typing something new clears the filters the last query had set.
  const current = () => ({
    q: input.value.trim() === input.dataset.typed ? input.dataset.rest || "" : input.value.trim(),
    trade: filters.elements.trade.value,
    state: filters.elements.state.value,
    city: filters.elements.city.value.trim(),
    web: filters.elements.web.checked ? "1" : "",
    sort: filters.elements.sort.value,
    page: "1",
  });
  function fill(state) {
    input.value = state.q;
    for (const key of ["trade", "state", "sort"]) {
      const select = filters.elements[key];
      select.value = [...select.options].some((option) => option.value === state[key]) ? state[key] : "";
    }
    filters.elements.city.value = state.city;
    filters.elements.web.checked = state.web === "1";
  }
  // "roofing denver" sets Trade = Roofing, City = Denver and State = Colorado, so the filters show why each result is there.
  // Words that only name a trade, a state or a city leave the text search; a company name stays in it.
  const aliases = {
    roofer: "roofing", roofers: "roofing", electrician: "electrical", electricians: "electrical", electric: "electrical",
    plumber: "plumbing", plumbers: "plumbing", painter: "painting", painters: "painting", mechanical: "hvac",
    "general contractor": "general contracting", "general contractors": "general contracting", gc: "general contracting",
    architect: "architects", engineer: "engineers", designer: "designers", "interior designer": "designers",
    landscaper: "landscaping", landscapers: "landscaping", mason: "masonry", masons: "masonry", "tile setter": "tile",
    framer: "framing", framers: "framing", carpenter: "carpentry", carpenters: "carpentry", fence: "fencing", pool: "pools",
    sprinkler: "fire protection", sprinklers: "fire protection", glazier: "glazing", glaziers: "glazing", window: "windows",
    excavator: "excavation", excavating: "excavation", paver: "paving", asphalt: "paving", demo: "demolition",
    "drywall contractor": "drywall", insulator: "insulation", siding: "siding", solar: "solar", stucco: "stucco",
  };
  function parse(state) {
    const index = nwData.index;
    let words = nwData.words(state.q);
    if (!words.length || !index) return null;
    const out = { ...state };
    const take = (size, i) => words.splice(i, size);
    const scan = (test) => {
      for (let size = 3; size >= 1; size--)
        for (let i = 0; i + size <= words.length; i++) {
          const hit = test(words.slice(i, i + size).join(" "));
          if (hit) {
            take(size, i);
            return hit;
          }
        }
      return null;
    };
    if (!out.trade) {
      const tradeKey = scan((text) => {
        const key = aliases[text] || text;
        const found = index.trades.find((item) => item[0] === key || item[1].toLocaleLowerCase() === key || item[0] + "s" === key);
        return found ? found[0] : null;
      });
      if (tradeKey) out.trade = nw.slug(tradeKey);
    }
    if (!out.state) {
      const named = scan((text) => index.states.find((item) => item[2].toLocaleLowerCase() === text) || null);
      if (named) out.state = named[1];
    }
    if (!out.city) {
      const town = scan((text) => (index.cities[text] ? text : null));
      if (town) {
        const codes = index.cities[town];
        const chosen = out.state ? index.states.find((item) => item[1] === out.state) : null;
        if (!chosen || codes.includes(chosen[0])) {
          out.city = nw.title(town);
          const home = codes.length === 1 ? codes[0] : index.home?.[town];
          if (!out.state && home) out.state = index.states.find((item) => item[0] === home)?.[1] || "";
        } else words.push(...town.split(" "));
      }
    }
    if (out.trade === state.trade && out.state === state.state && out.city === state.city) return null;
    out.q = words.join(" ");
    return out;
  }
  function fillCities(stateSlug) {
    if (!nwData.index) return;
    const state = nwData.index.states.find((item) => item[1] === stateSlug);
    const names = state
      ? Object.entries(nwData.index.cities)
          .filter(([, codes]) => codes.includes(state[0]))
          .map(([town]) => town)
      : [];
    cities.replaceChildren(...names.slice(0, 600).map((town) => Object.assign(document.createElement("option"), { value: nw.title(town) })));
  }
  function pages(total, page) {
    const last = Math.max(1, Math.ceil(total / size));
    pager.hidden = last <= 1;
    if (last <= 1) return pager.replaceChildren();
    const state = read();
    const href = (n) => {
      const params = new URLSearchParams(location.search);
      if (n > 1) params.set("page", n);
      else params.delete("page");
      return location.pathname + (params.size ? "?" + params : "");
    };
    const item = (label, n, cls) => {
      const a = nw.el("a", cls || "", label);
      a.href = href(n);
      if (n === page) a.setAttribute("aria-current", "page");
      a.addEventListener("click", (event) => {
        event.preventDefault();
        write({ ...state, page: String(n) }, true);
        render(n);
        root.scrollIntoView({ block: "start" });
      });
      return a;
    };
    const nodes = [];
    if (page > 1) nodes.push(item("Previous", page - 1, "step"));
    const shown = new Set([1, last, page - 1, page, page + 1].filter((n) => n >= 1 && n <= last));
    let previous = 0;
    for (const n of [...shown].sort((a, b) => a - b)) {
      if (n - previous > 1) nodes.push(nw.el("span", "gap", "…"));
      nodes.push(item(String(n), n));
      previous = n;
    }
    if (page < last) nodes.push(item("Next", page + 1, "step"));
    pager.replaceChildren(...nodes);
  }
  function describe(state, total, done) {
    const trade = nwData.index?.trades.find((item) => nw.slug(item[0]) === state.trade);
    const place = [state.city ? nw.title(state.city) : "", state.state ? nwData.index?.states.find((s) => s[1] === state.state)?.[2] : ""]
      .filter(Boolean)
      .join(", ");
    // The heading repeats what was typed, trade words included ("Results for “peach state roofing”"), when words of a name
    // are left after the trade and place were read from it.
    const asked = state.q && input.dataset.typed && input.value.trim() === input.dataset.typed ? input.dataset.typed : state.q;
    let text = state.q ? "Results for “" + asked + "”" : trade ? trade[1] + " " + nw.noun(trade[0]) + "s" : "All listings";
    if (place) text += " in " + place;
    heading.textContent = text + ".";
    document.title = nw.suffix(text);
    // Companies headquartered outside the state searched follow the list and are counted apart from it.
    const plus = elsewhere ? ", plus " + elsewhere + " headquartered elsewhere" : "";
    count.textContent = done ? nw.count(total) + " found" + plus : "Searching · " + nw.count(total) + " so far";
    // The lead line under the heading says what the list is: "137 roofing contractors in Denver, Colorado. Best fit first."
    if (lead && done) {
      const name = trade ? (trade[1] === "HVAC" ? "HVAC" : trade[1].toLocaleLowerCase()) : "";
      const noun = !trade ? (total === 1 ? "listing" : "listings") : nw.firms[trade[0]] ? nw.firms[trade[0]] + (total === 1 ? "" : "s") : name + " contractor" + (total === 1 ? "" : "s");
      const sorted = state.sort === "name" ? "Sorted by name." : state.sort === "city" ? "Sorted by city." : "Best fit first.";
      if (!total && !elsewhere) {
        lead.textContent = (state.q ? "No listings match “" + asked + "”" + (place ? " in " + place : "") : "No " + noun + " are listed" + (place ? " in " + place : "")) +
          ". Try a nearby city or a broader trade.";
      } else
        lead.textContent = total.toLocaleString("en-US") + " " + noun + (state.q ? " matching “" + asked + "”" : "") +
          (place ? " in " + place : state.q ? "" : " listed") + ". " + sorted +
          (elsewhere ? " " + elsewhere + (elsewhere === 1 ? " more, headquartered in another state, also serves " : " more, headquartered in other states, also serve ") + (place.split(", ").pop() || "these states") +
            " and follow the list." : "");
      if (nameHint) {
        const more = nw.el("a", "", "companies named “" + nameHint + "”");
        more.href = "/network/search?q=" + encodeURIComponent(nameHint) + "&by=name";
        lead.append(" Looking for a company? See ", more, ".");
      }
    }
  }
  function render(page) {
    const state = read();
    const last = Math.max(1, Math.ceil(found.length / size));
    page = Math.min(Math.max(1, page || Number(state.page) || 1), last);
    // A heading marks where the companies headquartered in other states begin ("Headquartered elsewhere · list Texas as a market").
    const nodes = [];
    found.slice((page - 1) * size, page * size).forEach(({ row, state: where }, i, shown) => {
      if (row[10] && (i === 0 || !shown[i - 1].row[10]))
        nodes.push(nw.el("p", "nw-elsewhere", "Headquartered elsewhere · also serve " + where[2]));
      nodes.push(nw.card(nw.fromShard(row, where)));
    });
    list.replaceChildren(...nodes);
    pages(found.length, page);
    if (found.length > size)
      count.textContent = nw.count(found.length - elsewhere) + " found" + (elsewhere ? ", plus " + elsewhere + " headquartered elsewhere" : "") +
        " · showing " + ((page - 1) * size + 1).toLocaleString("en-US") + " to " + Math.min(page * size, found.length).toLocaleString("en-US");
  }
  async function run() {
    let state = read();
    fill(state);
    const mine = ++version;
    await nwData.getIndex();
    if (mine !== version) return;
    if (!nwData.index) {
      idle(false);
      count.textContent = "Search is unavailable right now. Browse by state or trade from the network page.";
      return;
    }
    let parsed = state.by === "name" ? null : parse(state);
    let named = null;
    nameHint = "";
    if (state.by === "name") named = await nameStates(state.q);
    else if (parsed && parsed.city && parsed.city !== state.city) {
      // The words read as a city also start a company name: when words are left over ("apex contracting"), the name wins;
      // when the city is all that was typed ("apex"), the city search stands and the lead offers the name search.
      const hit = await nameStates(state.q);
      if (hit && nwData.words(parsed.q).length) {
        parsed = null;
        named = hit;
      } else if (hit) nameHint = state.q;
    }
    if (mine !== version) return;
    if (parsed) {
      const typed = state.q;
      input.dataset.auto = ["trade", "state", "city"].filter((key) => parsed[key] !== state[key]).join(" ");
      state = parsed;
      write(state, false);
      fill(state);
      input.value = typed;
      input.dataset.typed = typed;
      input.dataset.rest = state.q;
    } else if (!state.q && (state.trade || state.city)) {
      // A shared link carries only the filters: show them as a query the user can edit.
      const label = nwData.index.trades.find((item) => nw.slug(item[0]) === state.trade)?.[1] || "";
      const shown = [label.toLocaleLowerCase(), state.city].filter(Boolean).join(" ");
      input.value = shown;
      input.dataset.typed = shown;
      input.dataset.rest = "";
    }
    countFilters(state);
    const words = nwData.words(state.q);
    fillCities(state.state);
    if (!words.length && !state.trade && !state.state && !state.city) {
      heading.textContent = "Search the contractor network.";
      if (lead) lead.textContent = intro;
      list.replaceChildren();
      pager.hidden = true;
      empty.hidden = true;
      idle(true);
      return;
    }
    idle(false);
    const trade = nwData.index.trades.find((item) => nw.slug(item[0]) === state.trade)?.[0] || "";
    const city = state.city.toLocaleLowerCase();
    let wanted = state.state
      ? nwData.index.states.filter((item) => item[1] === state.state)
      : named
        ? nwData.index.states.filter((item) => named.has(item[0]))
        : nwData.targets(words.length ? words : city ? [city] : []);
    found = [];
    let left = wanted.length;
    describe(state, 0, false);
    list.replaceChildren();
    empty.hidden = true;
    const order = (a, b) =>
      state.sort === "name"
        ? a.row[0].localeCompare(b.row[0])
        : state.sort === "city"
          ? (a.row[1] || "~").localeCompare(b.row[1] || "~") || a.row[0].localeCompare(b.row[0])
          : // On a city search, companies with their head office in the city come before those that list it as a market.
            (city ? ((a.row[1] || "").toLocaleLowerCase() !== city) - ((b.row[1] || "").toLocaleLowerCase() !== city) : 0) ||
            a.score - b.score;

    await Promise.all(
      wanted.map((where) =>
        nwData.getShard(where).then((rows) => {
          if (mine !== version) return;
          for (const item of rows) {
            const row = item.row;
            if (!words.every((word) => item.text.includes(word))) continue;
            // One count basis (network.counts): a trade filter matches the company's main trade, as every count does.
            if (trade && row[2] !== trade) continue;
            if (city && (row[1] || "").toLocaleLowerCase() !== city && !nw.list(row[6]).some((town) => town.toLocaleLowerCase() === city)) continue;
            if (state.web && !row[8]) continue;
            found.push({ ...item, score: nwData.boost(item, words.concat(trade ? [trade] : [])) });
          }
          left -= 1;
          if (left === 0 || found.length < 200) {
            found.sort(order);
            // Companies headquartered where the search points come first; Spotlights based in another state follow in their own
            // row (and a Spotlight found in its head office state shows there only).
            found = nwData.unique(found.filter((item) => !item.row[10]).concat(found.filter((item) => item.row[10])));
            const away = found.filter((item) => item.row[10]);
            elsewhere = away.length;
            describe(state, found.length - elsewhere, left === 0);

            render();
            empty.hidden = !(left === 0 && found.length === 0);
          }
        }),
      ),
    );
  }
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const next = current();
    if (input.value.trim() !== input.dataset.typed) {
      for (const key of (input.dataset.auto || "").split(" ").filter(Boolean)) next[key] = "";
      input.dataset.typed = input.dataset.rest = input.dataset.auto = "";
    }
    write(next, true);
    run();
  });
  filters.addEventListener("change", () => {
    write(current(), false);
    run();
  });
  filters.addEventListener("submit", (event) => event.preventDefault());
  filters.addEventListener("reset", () =>
    queueMicrotask(() => {
      write({ ...current(), trade: "", state: "", city: "", web: "", sort: "" }, false);
      run();
    }),
  );
  window.addEventListener("popstate", run);
  run();
});
// State pages: search, trade, city, sort and website filters over the state's data file, kept in the address.
document.querySelectorAll("[data-nw-state]").forEach((group) => {
  const tools = group.querySelector("[data-nw-tools]");
  const input = tools.elements.q;
  const list = group.querySelector("[data-nw-rows]");
  const count = group.querySelector("[data-nw-count]");
  const more = group.querySelector("[data-nw-more]");
  const empty = group.querySelector("[data-nw-empty]");
  const step = 24;
  let shown = step;
  let data = null;
  let rows = [];
  const params = new URLSearchParams(location.search);
  // A city page fixes the city; a state page can be narrowed to one by its city filter (?city=).
  const fixedCity = group.dataset.nwCity || "";
  const keys = fixedCity ? ["q", "trade", "sort"] : ["q", "trade", "city", "sort"];
  const heading = document.querySelector("h1[data-nw-h1]");
  const stateTitle = document.title;
  let preset = false;
  for (const key of keys) {
    const value = params.get(key);
    if (!value) continue;
    const field = tools.elements[key];
    if (field.tagName === "SELECT" && ![...field.options].some((option) => option.value === value)) continue;
    field.value = value;
    preset = true;
  }
  if (params.get("web") === "1") {
    tools.elements.web.checked = true;
    preset = true;
  }
  const ready = fetch(group.dataset.nwState)
    .then((response) => response.json())
    .then((json) => {
      data = json;
      rows = json.rows.map((row, rank) => ({
        row,
        rank,
        text: [row[1], row[3], row[4], row[5], row[8]].join(" ").toLocaleLowerCase(),
        trades: [row[4], ...nw.list(row[5])],
        towns: [row[3], ...nw.list(row[8])],
      }));
    })
    .catch(() => {});
  function sync() {
    const next = new URLSearchParams();
    for (const key of keys) if (tools.elements[key].value.trim()) next.set(key, tools.elements[key].value.trim());
    if (tools.elements.web.checked) next.set("web", "1");
    const url = location.pathname + (next.size ? "?" + next : "") + location.hash;
    history.replaceState(null, "", url);
  }
  async function update(reset) {
    await ready;
    if (!data) return;
    if (reset) shown = step;
    const words = input.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    const trade = tools.elements.trade.value;
    const city = tools.elements.city.value;
    const sort = tools.elements.sort.value;
    const web = tools.elements.web.checked;
    const found = rows.filter(
      (item) =>
        words.every((word) => item.text.includes(word)) &&
        (!trade || item.row[4] === trade) &&
        (!city || item.towns.includes(city)) &&
        // Companies headquartered in another state sit in their own "Headquartered elsewhere" row after the list.
        !item.row[15] &&
        (!web || item.row[2]),
    );
    // With a trade chosen, companies whose main trade it is come first (Spotlight or not); with a city, companies based in
    // the city come first, then companies elsewhere in the state that serve it, then out-of-state companies; then rank.
    const place = (item) => (!city || item.row[3] === city ? 0 : item.row[15] ? 2 : 1);
    if ((trade || city) && !sort)
      found.sort((a, b) => (trade ? (a.row[4] !== trade) - (b.row[4] !== trade) : 0) || place(a) - place(b) || a.rank - b.rank);
    if (heading && !fixedCity) {
      const where = city ? city + ", " + heading.dataset.nwH1 : heading.dataset.nwH1;
      heading.textContent = "Contractors in " + where + ".";
      document.title = city ? nw.suffix("Contractors in " + where + ": search by trade") : stateTitle;
    }
    if (sort === "name") found.sort((a, b) => a.row[1].localeCompare(b.row[1]));
    if (sort === "city") found.sort((a, b) => (a.row[3] || "~").localeCompare(b.row[3] || "~") || a.row[1].localeCompare(b.row[1]));
    list.replaceChildren(...found.slice(0, shown).map((item) => nw.card(nw.fromRow(item.row, data.code, group.dataset.nwSlug))));
    count.textContent = nw.count(found.length) + (found.length > shown ? ", showing " + shown : "");
    more.hidden = found.length <= shown;
    empty.hidden = found.length !== 0;
  }
  if (preset) update(true);
  tools.addEventListener("submit", (event) => event.preventDefault());
  input.addEventListener("input", () => {
    sync();
    update(true);
  });
  tools.addEventListener("change", () => {
    sync();
    update(true);
  });
  more.addEventListener("click", () => {
    shown += step;
    update(false);
  });
});
// "Headquartered elsewhere" on a state or city page shows its first cards; "Show all" adds the rest from the state's data file
// (rows with a head office line, row[15]; on a city page, those that list the city as a market).
document.querySelectorAll("[data-nw-away]").forEach((box) => {
  const button = box.querySelector("[data-nw-away-more]");
  const list = box.querySelector("[data-nw-away-rows]");
  if (!button || !list) return;
  button.addEventListener("click", async () => {
    button.disabled = true;
    try {
      const data = await fetch(box.dataset.nwAway).then((response) => response.json());
      const town = box.dataset.nwAwayTown || "";
      const slug = box.dataset.nwAway.split("/").pop().replace(/\.json$/, "");
      const away = data.rows.filter((row) => row[15] && (!town || row[3] === town || nw.list(row[8]).includes(town)));
      const shown = Number(box.dataset.nwAwayShown) || 0;
      list.append(...away.slice(shown).map((row) => nw.card(nw.fromRow(row, data.code, slug))));
      button.closest(".nw-more")?.remove();
    } catch {
      button.disabled = false;
    }
  });
});
// The listing a page is about: <state>/<company>, from the page itself, the clean address or an old ?c= link.
function nwRef(root) {
  const match = location.pathname.match(/^\/network\/([a-z-]+)\/([a-z0-9-]+)\/?$/);
  const ref = root.dataset.ref || (match ? match[1] + "/" + match[2] : "") || new URLSearchParams(location.search).get("c") || "";
  const [slug, key] = ref.split("/");
  return /^[a-z-]+$/.test(slug || "") && /^[a-z0-9-]+$/.test(key || "") ? [slug, key] : [];
}
async function nwListing(base, slug, key) {
  try {
    const data = await fetch(base + slug + ".json").then((response) => response.json());
    const row = data.rows.find((item) => item[0] === key);
    return row ? { data, row } : null;
  } catch {
    return null;
  }
}
// Pages that learn the company in the browser carry one sample bid package per kind of work; keep the one for its trade.
function nwPackage(root, trade) {
  const boxes = root.querySelectorAll("[data-pkg]");
  if (!boxes.length) return;
  let map = {};
  try {
    map = JSON.parse(root.dataset.pkgs || "{}");
  } catch {}
  const want = map[trade] || "interiors";
  boxes.forEach((box) => (box.dataset.pkg === want ? (box.hidden = false) : box.remove()));
}
// Logos written into the HTML fall back to the initials monogram when the image cannot load.
document.querySelectorAll(".nw-logo.img[data-i] img").forEach((picture) => {
  const swap = () => nw.monogram(picture.parentNode);
  if (picture.complete && picture.naturalWidth === 0) swap();
  else picture.addEventListener("error", swap, { once: true });
});
document.querySelectorAll("[data-nw-profile]").forEach(async (root) => {
  const part = (name) => root.querySelector('[data-f="' + name + '"]');
  const [slug, key] = nwRef(root);
  // The bare shell address has no company: send it to search.
  if (!slug && location.pathname.replace(/\/$/, "") === "/network/company") return location.replace("/network/search");
  const fail = () => {
    part("name").textContent = "Listing not found";
    part("sub").textContent = "This company is not in the network, or the link is out of date.";
    part("status").textContent = "Contractor network";
    // The "could not find" panel exists only on a miss.
    const missing = nw.el("div", "nw-missing");
    missing.append(
      nw.el("h2", "", "We could not find that company."),
      nw.el("p", "", "The link may be out of date, or the company may have asked to be removed. Search the network by name, city or trade, or browse by state or trade."),
    );
    const actions = nw.el("div", "buttonrow");
    for (const [text, href, cls] of [["Search contractors", "/network/search", "btn"], ["Browse by trade", "/network/trades", "ghost"], ["Browse by state", "/network#states", "ghost"]]) {
      const anchor = nw.el("a", cls, text);
      anchor.href = href;
      actions.append(anchor);
    }
    missing.append(actions);
    root.querySelector(".nw-profile")?.before(missing);
    root.classList.add("is-missing");
    document.title = nw.suffix("Listing not found");
  };
  if (!slug) return fail();
  // Old /network/company?c=<state>/<company> links move to the clean address.
  const clean = "/network/" + slug + "/" + key;
  if (location.pathname !== clean) history.replaceState(null, "", clean + location.hash);
  const found = await nwListing(root.dataset.nwProfile, slug, key);
  if (!found) {
    // /network/<state>/<city> for a city without its own page: open the state list filtered to that city.
    try {
      const data = await fetch(root.dataset.nwProfile + slug + ".json").then((response) => response.json());
      const town = data.rows.map((item) => item[3]).find((name) => name && nw.slug(name) === key);
      if (town) return location.replace("/network/" + slug + "?city=" + encodeURIComponent(town) + "#contractors");
    } catch {}
    return fail();
  }
  const { data, row } = found;
  const [, name, website, town, trade, , size, , , featured, about, office] = row;
  // A Spotlight company's other states share one profile, at its head office.
  if (row[14]) return location.replace("/network/" + row[14]);
  nwPackage(root, trade);
  const where = town ? town + ", " : "";
  const others = nw.list(row[5]).filter((t) => t !== trade);
  const markets = nw.list(row[8]);
  const states = nw.list(row[12]);
  const services = nw.list(row[13]);
  const info = nw.fromRow(row, data.code, slug);
  // Sample mode (network_examples.py): the state file holds the examples only, so no counts, nearby companies or
  // state and city pages; place links go to the coverage map.
  const statePath = data.sample ? "/network#states" : "/network/" + slug;
  const label = nw.trade;
  const stateName = (text) => nw.title(text.replace(/-/g, " ")).replace(" Of ", " of ");
  const kind = nw.kind(trade);
  const Kind = kind.charAt(0).toUpperCase() + kind.slice(1);
  // Pass 52: network.profile_meta's rule; the title drops the city, then the place, to stay within 70 with " | OuterSuite".
  const headTitle = [name + ": " + kind + " in " + where + data.name, name + ": " + kind + " in " + data.name, name + ": " + kind]
    .find((t) => t.length <= 57) || name + ": " + kind;
  nw.setHead(
    headTitle,
    [". Its trades, markets and website. Add it to a bid list or claim the listing.", ". Add it to a bid list or claim the listing."]
      .map((tail) => name + " is listed as " + nw.article(kind) + " " + kind + " in " + where + data.name + tail)
      .find((d, i) => d.length <= 160 || i === 1), // pass 53: network.profile_meta's 160-character rule
    clean,
  );
  part("logo").replaceChildren(nw.logo(name, trade, info.art, true));
  part("name").textContent = name;
  part("status").textContent = featured ? "Spotlight · picked by OuterSuite editors" : "Listed from public records";
  part("sub").textContent = Kind + " · " + (featured && office ? "HQ " + office : where + data.name);
  for (const id of ["bid", "bid2"]) part(id).href = info.bid;
  for (const id of ["claim", "claim2"]) part(id).href = "/network/claim?c=" + slug + "/" + key;
  part("remove").href = "/network/remove?listing=" + slug + "/" + key;
  if (website) {
    part("visit").href = "https://" + website;
    part("visit").hidden = false;
  }
  const glance = [[label(trade), nw.firms[trade] ? "Discipline" : "Primary trade"],
    [office || where + data.name, office ? "Head office" : town ? "Location" : "State · city not on record"],
    [featured ? "Public website" : "Public records", "Listing source"]];
  if (states.length > 1) glance.push([String(states.length), "States served"]);
  else if (markets.length > 1) glance.push([String(markets.length), "Markets in " + data.name]);
  else if (size) glance.push([size, "Company size"]);
  else glance.push(["December 2026", "Last updated"]);
  const stats = nw.el("dl", "nw-stats");
  stats.append(
    ...glance.map(([value, text]) => {
      const cell = nw.el("div");
      cell.append(nw.el("dt", "", text), nw.el("dd", "", value));
      return cell;
    }),
  );
  part("glance").replaceChildren(stats);
  const also = others.length
    ? " It is also listed for " + (others.length > 1 ? others.slice(0, -1).map(label).join(", ") + " and " : "") + label(others.at(-1)) + "."
    : "";
  // An unclaimed listing's About: what it is, where it sits in the network and what the listing holds.
  const localRows = data.rows.filter((item) => !item[15]);
  // Counted as every page counts (network.counts): by main trade.
  const peers = (rows) => rows.filter((item) => item[4] === trade).length;
  const among = (n, where) =>
    n <= 1 ? " It is the only " + kind + " listed in " + where + "." : " It is one of " + n.toLocaleString("en-US") + " " + kind + "s listed in " + where + ".";
  const placeLine = data.sample ? "" : town && !row[15]
    ? among(peers(localRows.filter((item) => item[3] === town || nw.list(item[8]).includes(town))), town)
    : !town && !office
      ? " No city is on record for it, so it is listed on the " + data.name + " list" +
        (peers(localRows) <= 1 ? ", the only " + kind + " there," : ", among " + peers(localRows).toLocaleString("en-US") + " " + kind + "s there,") +
        " and not on a city page."
      : "";
  const heldLine = featured ? "" : " The listing shows business details from public records only; the company can claim it to add its service area, projects and documents.";
  part("about").textContent = about || name + " is " + nw.article(kind) + " " + kind + (town ? " based in " + where + data.name : " in " + data.name) + "." + also + placeLine + heldLine;
  // Trades as chips, each linking to its buying guide.
  part("trades").replaceChildren(
    ...[trade, ...others].map((item, index) => {
      const chip = nw.el("li", index === 0 ? "main" : "");
      const anchor = nw.el("a", "", label(item));
      anchor.href = "/network/trades/" + nw.slug(item);
      chip.append(anchor);
      if (index === 0) chip.append(nw.el("em", "", nw.firms[trade] ? "Discipline" : "Primary"));
      return chip;
    }),
  );
  part("guide").href = "/network/trades/" + nw.slug(trade);
  part("guide").textContent = "What " + label(trade).toLowerCase().replace("hvac", "HVAC") + " covers";
  if (services.length) {
    part("services-block").hidden = false;
    part("services").replaceChildren(...services.map((service) => nw.el("li", "", service)));
  }
  // The hero already shows the trade, location and source: the details list only what it does not.
  const facts = [];
  if (others.length) facts.push(["Other trades", others.map(label).join(", ")]);
  // Company size is listed here only when the hero band did not already show it.
  if (size && (states.length > 1 || markets.length > 1)) facts.push(["Company size", size]);
  const details = part("details");
  details.replaceChildren();
  for (const [text, value] of facts) {
    const line = nw.el("div");
    line.append(nw.el("dt", "", text), nw.el("dd", "", value));
    details.append(line);
  }
  const web = nw.el("div");
  const answer = nw.el("dd");
  if (website) {
    const anchor = nw.el("a", "", website);
    anchor.href = "https://" + website;
    anchor.rel = "nofollow noopener";
    anchor.target = "_blank";
    answer.append(anchor);
  } else answer.textContent = "Not listed";
  web.append(nw.el("dt", "", "Website"), answer);
  details.append(web);
  part("source").textContent = featured ? "Its public website" : "Public business records";
  part("featured-row").hidden = !featured;
  if (markets.length > 1) {
    part("markets-block").hidden = false;
    part("markets-title").textContent = "Markets served in " + data.name;
    part("markets").replaceChildren(...markets.map((market) => nw.el("li", "", market)));
  }
  const elsewhere = states.filter((item) => item !== slug);
  if (elsewhere.length) {
    part("states-block").hidden = false;
    // Six states, then "+N more" that opens the rest.
    const cells = elsewhere.map((item, index) => {
      const cell = nw.el("li");
      const anchor = nw.el("a", "", stateName(item));
      // One profile per company: the chips open each state's list, filtered to the trade.
      anchor.href = "/network/" + item + "?trade=" + encodeURIComponent(trade);
      cell.append(anchor);
      if (index >= 6) cell.hidden = true;
      return cell;
    });
    if (elsewhere.length > 6) {
      const more = nw.el("li", "more");
      const open = nw.el("button", "", "+" + (elsewhere.length - 6) + " more");
      open.type = "button";
      open.addEventListener("click", () => {
        cells.forEach((cell) => (cell.hidden = false));
        more.remove();
      });
      more.append(open);
      cells.push(more);
    }
    part("states").replaceChildren(...cells);
  }
  part("map").src = "/assets/network/states/" + data.code.toLowerCase() + ".svg";
  part("map").alt = data.name + " marked on a map of the United States";
  for (const id of ["state-link", "state-all"]) part(id).href = statePath;
  part("state-link").textContent = data.name;
  // The state's own list (companies headquartered there), counted as the state page counts it.
  const local = data.rows.filter((item) => !item[15]);
  part("state-all").textContent = (local.length === 1 ? "The only listing" : "All " + nw.count(local.length)) + " in " + data.name;
  if (town && !row[15]) {
    // The city page when the city has one, else the state list filtered to the city; counts use the search's rule.
    const hasPage = (data.cities || []).includes(nw.slug(town));
    const townPath = hasPage ? statePath + "/" + nw.slug(town) : statePath + "?city=" + encodeURIComponent(town) + "#contractors";
    const inTown = local.filter((item) => item[3] === town || nw.list(item[8]).includes(town));
    const tradeInTown = inTown.filter((item) => item[4] === trade).length;
    part("city-crumb").hidden = false;
    part("city-link").href = townPath;
    part("city-link").textContent = town;
    part("around").textContent = "Around " + town;
    part("town-row").hidden = false;
    part("town-all").href = townPath;
    part("town-all").textContent = nw.count(inTown.length) + " in " + town;
    part("town-trade-row").hidden = false;
    part("town-trade").href = (hasPage ? statePath + "/" + nw.slug(town) + "?" : statePath + "?city=" + encodeURIComponent(town) + "&") +
      "trade=" + encodeURIComponent(trade) + "#contractors";

    part("town-trade").textContent = tradeInTown.toLocaleString("en-US") + " " + (tradeInTown === 1 ? kind : kind + "s") + " in " + town;
  } else if (!office) {
    // No city on record: the box is about the state, with the trade's list there.
    const inState = peers(local);
    part("around").textContent = "Around " + data.name;
    part("town-trade-row").hidden = false;
    part("town-trade").href = statePath + "?trade=" + encodeURIComponent(trade) + "#contractors";
    part("town-trade").textContent = inState.toLocaleString("en-US") + " " + (inState === 1 ? kind : kind + "s") + " in " + data.name;
  }

  const same = data.rows.filter((item) => item !== row && item[4] === trade);
  const near = [...same.filter((item) => item[3] === town), ...same.filter((item) => item[3] !== town)].slice(0, 6);
  part("near-title").textContent = "More " + kind + "s in " + data.name + ".";
  part("near").replaceChildren(...near.map((item) => nw.card(nw.fromRow(item, data.code, slug))));
  part("near").closest("section").hidden = !near.length || Boolean(data.sample);
  if (data.sample) {
    part("around").textContent = "Where it is listed";
    for (const id of ["town-row", "town-trade-row"]) part(id).hidden = true;
    part("state-all").textContent = "Contractors by state, across the network";
    part("city-link").href = statePath;
  }
});
// /network/bid-list?c=<state>/<company>: the signed-in preview, with the chosen company on the Lakeline Commons list.
document.querySelectorAll("[data-nw-bidlist]").forEach(async (root) => {
  const part = (name) => root.querySelector('[data-f="' + name + '"]');
  const [slug, key] = nwRef(root);
  if (!slug) return;
  const found = await nwListing(root.dataset.nwBidlist, slug, key);
  if (!found) return;
  const { data, row } = found;
  const [, name, , town, trade] = row;
  nwPackage(root, trade);
  part("title").textContent = "Add " + name + " to a bid list.";
  part("lead").textContent =
    "Signed in, " + name + " goes straight onto the bid list for your package, beside the vendors you already use, and is invited with the same scope as every other bidder. This is what that looks like.";
  part("back").href = "/network/" + slug + "/" + key;
  part("back").textContent = "Back to " + name;
  part("bid-name").textContent = name;
  part("bid-place").textContent = (town ? town + ", " : "") + data.code + " · from the contractor network";
  part("bid-trade").textContent = nw.trade(trade);
  document.title = nw.suffix("Add " + name + " to a bid list");
});
// The claim search's name index (network.py name_words / name_key): /assets/network/names/<start>.json holds every listing
// with a word starting that way, so finding your own company loads one small file.
const nwNames = {
  base: "/assets/network/names/",
  index: null,
  loading: null,
  files: new Map(),
  getIndex() {
    return (this.loading ??= fetch(this.base + "index.json")
      .then((response) => response.json())
      .then((data) => (this.index = { stop: new Set(data.stop), split: new Set(data.split), common: new Set(data.common) }))
      .catch(() => null));
  },
  key(word) {
    const w = word.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (w.length < 2 || this.index.stop.has(w)) return null;
    const k = this.index.split.has(w.slice(0, 3)) ? (w.length >= 4 ? w.slice(0, 4) : w + "_") : w.length >= 3 ? w.slice(0, 3) : w;
    return this.index.common.has(k) ? null : k;
  },
  get(key) {
    if (!this.files.has(key))
      this.files.set(key, fetch(this.base + key + ".json").then((response) => (response.ok ? response.json() : [])).catch(() => []));
    return this.files.get(key);
  },
};
// /network/claim: find, confirm, verify by company email domain, edit. ?c=<state>/<company> arrives prefilled.

document.querySelectorAll("[data-claim]").forEach((root) => {
  const q = (selector) => root.querySelector(selector);
  const input = q("[data-claim-q]");
  const matches = q("[data-claim-matches]");
  const count = q("[data-claim-count]");
  const pick = q("[data-claim-pick]");
  const agree = q("[data-claim-agree]");
  const yes = q('[data-claim-go="verify"]');
  const form = q("[data-claim-form]");
  const email = q("[data-claim-email]");
  const company = q("[data-claim-company]");
  const check = q("[data-claim-check]");
  const domainNote = q("[data-claim-domain]");
  const feedback = q("[data-claim-feedback]");
  let chosen = null;
  let version = 0;
  root.classList.add("is-live");
  function show(step) {
    root.dataset.step = step;
    const order = ["find", "confirm", "verify", "edit"];
    for (const panel of root.querySelectorAll("[data-claim-step]")) panel.hidden = panel.dataset.claimStep !== step;
    for (const tab of root.querySelectorAll("[data-claim-tab]")) {
      const at = order.indexOf(tab.dataset.claimTab);
      tab.classList.toggle("done", at < order.indexOf(step));
      if (tab.dataset.claimTab === step) tab.setAttribute("aria-current", "step");
      else tab.removeAttribute("aria-current");
    }
  }
  const domain = () => (chosen?.website || "").replace(/^www\./, "").toLowerCase();
  function choose(listing) {
    chosen = listing;
    pick.replaceChildren();
    if (listing.isNew) {
      pick.append(nw.el("p", "pl5-hint", "New listing request. Give your company name in the next step; a person adds the listing once your email is confirmed."));
      company.value = input.value.trim();
      company.readOnly = false;
    } else {
      pick.append(nw.card(listing, true));
      company.value = listing.name;
      company.readOnly = true;
    }
    domainNote.textContent = domain() || "not on the listing";
    for (const node of root.querySelectorAll("[data-claim-ed-name]")) node.textContent = listing.isNew ? "Your company" : listing.name;
    for (const node of root.querySelectorAll("[data-claim-ed-trade]")) node.textContent = listing.trade ? nw.trade(listing.trade) : "Main trade";
    agree.checked = false;
    yes.disabled = true;
    verifyEmail();
    show("confirm");
  }
  function verifyEmail() {
    const at = email.value.trim().toLowerCase().split("@")[1] || "";
    const site = domain();
    if (!at) check.textContent = site ? "Use an email ending in @" + site + " to confirm the claim fastest." : "";
    else if (site && (at === site || at.endsWith("." + site)))
      check.textContent = "Your email matches the listing’s website domain. We confirm the claim at this address.";
    else
      check.textContent = site
        ? "This email is not at " + site + ". You can still send the request; a person will verify the claim another way."
        : "A person will verify the claim, for example from a license or insurance certificate in the company’s name.";
    check.classList.toggle("ok", !!at && !!site && (at === site || at.endsWith("." + site)));
  }
  // The city and state at the end of a claim search, read from the network index: words = the name words left over.
  async function claimPlace(words) {
    await nwData.getIndex();
    const index = nwData.index;
    const out = { words, city: "", state: null };
    if (!index) return out;
    let rest = words.slice();
    for (const n of [2, 1]) {
      if (rest.length <= n) continue;
      const tail = rest.slice(-n).join(" ");
      const hit = index.states.find((item) => item[2].toLocaleLowerCase() === tail || (n === 1 && tail.length === 2 && item[0].toLocaleLowerCase() === tail));
      if (hit) {
        out.state = hit;
        rest = rest.slice(0, -n);
        break;
      }
    }
    for (const n of [3, 2, 1]) {
      if (rest.length <= n) continue;
      const tail = rest.slice(-n).join(" ");
      const codes = index.cities[tail];
      if (codes && (!out.state || codes.includes(out.state[0]))) {
        out.city = tail;
        rest = rest.slice(0, -n);
        break;
      }
    }
    out.words = rest;
    return out;
  }
  async function search() {
    let words = nwData.words(input.value);
    const mine = ++version;
    if (!words.length) {
      matches.replaceChildren();
      count.textContent = "Start typing your company name. Add your city to narrow it down.";
      return;
    }
    count.textContent = "Searching";
    // A city or state typed after the name ("peach state roofing lawrenceville ga") narrows the matches to it.
    const where = await claimPlace(words);
    if (mine !== version) return;
    words = where.words;
    let found = [];
    // One small name file for the first distinctive word typed (nwNames); the national search files only when every word
    // typed is a common one ("roofing", "electric").
    await nwNames.getIndex();
    if (mine !== version) return;
    const key = nwNames.index ? words.map((word) => nwNames.key(word)).find(Boolean) : null;
    if (key) {
      const rows = await nwNames.get(key);
      if (mine !== version) return;
      rows.forEach((r, rank) => {
        const text = [r[0], r[1], r[8], r[4]].join(" ").toLocaleLowerCase();
        if (words.every((word) => text.includes(word)))
          found.push({ row: [r[0], "", r[2], r[3], r[5], "", "", 0, r[6], r[7], r[1]], state: [r[4], nw.slug(r[8]), r[8]], score: rank / rows.length });
      });
    } else {
      await nwData.getIndex();
      if (mine !== version || !nwData.index) return;
      // A place typed with the name loads only that place's files ("roofing denver": Colorado), not every state.
      const index = nwData.index;
      const codes = where.state
        ? [where.state[0]]
        : where.city
          ? index.home?.[where.city] ? [index.home[where.city]] : index.cities[where.city] || []
          : [];
      const shards = codes.length ? index.states.filter((state) => codes.includes(state[0])) : nwData.targets(words);
      await Promise.all(
        shards.map((state) =>
          nwData.getShard(state).then((rows) => {
            for (const item of rows) if (words.every((word) => item.text.includes(word))) found.push(item);
          }),
        ),
      );
      if (mine !== version) return;
    }
    if (where.city || where.state) {
      const city = where.city;
      const code = where.state?.[0];
      const here = found.filter(({ row, state }) => {
        const place = (row[1] || "").toLocaleLowerCase();
        const away = (row[10] || "").toLocaleLowerCase();
        return (!code || state[0] === code) && (!city || place === city || place.startsWith(city + ",") || away.includes(city + ",") || nw.list(row[6]).some((town) => town.toLocaleLowerCase() === city));
      });
      if (here.length) found = here;
      else where.missed = true;
    }
    const name = words.join(" ");
    found.sort((a, b) => (b.row[0].toLowerCase().startsWith(name) ? 1 : 0) - (a.row[0].toLowerCase().startsWith(name) ? 1 : 0) || a.score - b.score);
    const best = found.slice(0, 8);
    const placed = where.city || where.state ? (where.city ? nw.title(where.city) : "") + (where.city && where.state ? ", " : "") + (where.state ? where.state[2] : "") : "";
    count.textContent = found.length
      ? nw.count(found.length) + (placed && !where.missed ? " in " + placed : "") +
        (placed && where.missed ? ". None listed in " + placed + "; showing every match" : "") +
        (found.length > 8 ? (placed ? ". Showing 8: add more of the company name." : ". Showing 8: add your city to narrow it down.") : ". Pick yours.")
      : "No listing matches. Try a shorter name, or request a new listing.";
    matches.replaceChildren(
      ...best.map(({ row, state }) => {
        const listing = nw.fromShard(row, state);
        const item = nw.el("li");
        const button = nw.el("button", "pl5-match");
        button.type = "button";
        button.append(nw.el("strong", "", listing.name), nw.el("span", "", listing.place + " · " + nw.trade(listing.trade)));
        button.addEventListener("click", () => choose({ ...listing, ref: state[1] + "/" + row[3] }));
        item.append(button);
        return item;
      }),
    );
  }
  let timer;
  input.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(search, 200);
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      search();
    }
  });
  q("[data-claim-new]").addEventListener("click", () => choose({ isNew: true, name: "", trade: "" }));
  agree.addEventListener("change", () => (yes.disabled = !agree.checked || !chosen));
  for (const button of root.querySelectorAll("[data-claim-go]"))
    button.addEventListener("click", () => {
      if (button.dataset.claimGo === "find") input.focus();
      show(button.dataset.claimGo);
    });
  for (const tab of root.querySelectorAll("[data-claim-tab]"))
    tab.addEventListener("click", () => {
      if (tab.classList.contains("done")) show(tab.dataset.claimTab);
    });
  email.addEventListener("input", verifyEmail);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const button = form.querySelector("[type=submit]");
    if (button.disabled) return;
    const at = email.value.trim().toLowerCase().split("@")[1] || "";
    const site = domain();
    form.elements.message.value = [
      chosen && !chosen.isNew ? "Claim request for the listing at /network/" + chosen.ref + "." : "Request for a new listing.",
      "Listing website: " + (site || "none") + ".",
      "Email domain " + (site && (at === site || at.endsWith("." + site)) ? "matches" : "does not match") + " the listing website.",
    ].join(" ");
    button.disabled = true;
    feedback.textContent = "Sending your claim request…";
    try {
      const payload = Object.fromEntries(new FormData(form));
      const response = await fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(20000),
      });
      if (!response.ok) throw new Error("Unable to save request");
      const reply = await response.json();
      if (!reply.saved) throw new Error("Request not confirmed");
      q("[data-claim-done]").textContent =
        "Your claim request for " + (company.value || "your company") + " has been received. A person checks it and writes to " +
        payload.email.trim() + " before the profile can be edited. This is the editor you will use.";
      show("edit");
    } catch {
      feedback.textContent = "We couldn’t confirm receipt. Retry, or email ";
      const a = document.createElement("a");
      a.href = "mailto:info@outersuite.com";
      a.textContent = "info@outersuite.com";
      feedback.append(a, " with the company name.");
    } finally {
      button.disabled = false;
    }
  });
  show("find");
  const [slug, key] = nwRef(root);
  if (slug)
    nwListing(root.dataset.claimData, slug, key).then((found) => {
      if (!found) return;
      const listing = nw.fromRow(found.row, found.data.code, slug);
      input.value = listing.name;
      choose({ ...listing, ref: slug + "/" + key });
    });
});
// /network/trades: filter the trade tiles as you type.
document.querySelectorAll("[data-tg-filter]").forEach((input) => {
  const groups = document.querySelector("[data-tg-groups]");
  const empty = document.querySelector("[data-tg-empty]");
  if (!groups) return;
  input.addEventListener("input", () => {
    const word = input.value.trim().toLowerCase();
    let shown = 0;
    for (const group of groups.querySelectorAll("[data-tg-group]")) {
      let here = 0;
      for (const tile of group.querySelectorAll("[data-name]")) {
        tile.hidden = !!word && !tile.dataset.name.includes(word);
        if (!tile.hidden) here += 1;
      }
      group.hidden = !here;
      shown += here;
    }
    empty.hidden = shown > 0;
  });
});
const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
function bidPrice({ cost, margin }) {
  if (cost === 0)
    return {
      field: "cost",
      message:
        "Enter a job cost greater than zero to calculate a selling price.",
    };
  if (margin >= 100)
    return { field: "margin", message: "Enter a gross margin below 100%." };
  const price = cost / (1 - margin / 100);
  if (!Number.isFinite(price))
    return {
      message:
        "The resulting price is too large to display. Check the cost and margin.",
    };
  return {
    results: {
      price: usd.format(price),
      markupPct: (100 * (margin / (100 - margin))).toFixed(1) + "%",
      profit: usd.format(price - cost),
    },
  };
}

function roofingSquares({ area, waste }) {
  const base = area / 100;
  const total = base * (1 + waste / 100);
  if (!Number.isFinite(total))
    return {
      message:
        "The resulting roof area is too large to display. Check the area and waste allowance.",
    };
  return {
    results: { base: number.format(base), total: number.format(total) },
  };
}

function jobsForTarget(target, average) {
  if (target === 0) return 0;
  const targetCents = Math.round(target * 100);
  const averageCents = Math.round(average * 100);
  if (
    Number.isSafeInteger(targetCents) &&
    Number.isSafeInteger(averageCents) &&
    averageCents > 0 &&
    targetCents / 100 === target &&
    averageCents / 100 === average
  ) {
    // Work in integer cents so a target such as $0.07 at $0.01 per job is exactly seven jobs.
    const centsPerJob = BigInt(averageCents);
    return Number((BigInt(targetCents) + centsPerJob - 1n) / centsPerJob);
  }
  return Math.ceil(target / average);
}

function bidVolume({ won, decided, avg, target }) {
  if (won > decided)
    return {
      field: "won",
      message:
        "Bids won cannot exceed total decided bids. Count both wins and losses in bids decided.",
    };
  if (target > 0 && avg === 0)
    return {
      field: "avg",
      message:
        "Enter a positive average job size for a positive revenue target.",
    };
  const jobs = jobsForTarget(target, avg);
  if (!Number.isSafeInteger(jobs))
    return {
      message:
        "The projected job count is too large to display accurately. Check the target and average job size.",
    };
  const results = {
    rate: decided ? ((won / decided) * 100).toFixed(1) + "%" : "No history",
    jobs: number.format(jobs),
    bids: "No projection",
  };
  if (jobs === 0) {
    results.bids = "0";
    return { results };
  }
  if (won === 0) {
    const message = decided
      ? "The recorded win rate is zero. A bid projection needs a decision history with at least one win."
      : "Enter decided bids and at least one win to project bid volume. The job target is based on your revenue goal.";
    return { results, message };
  }
  // Round up the exact count ratio, including when the result is a whole bid.
  const wins = BigInt(won);
  results.bids = number.format(
    (BigInt(jobs) * BigInt(decided) + wins - 1n) / wins,
  );
  return { results };
}

document.querySelectorAll("[data-calc]").forEach((panel) => {
  const inputs = [...panel.querySelectorAll("[data-num]")];
  const compute = {
    markup: bidPrice,
    squares: roofingSquares,
    winrate: bidVolume,
  }[panel.dataset.calc];
  function calculate() {
    const values = {};
    let entryIssue;
    for (const input of inputs) {
      const value = input.valueAsNumber;
      const key = input.dataset.num;
      const label = input.labels[0].textContent.trim();
      values[key] = value;
      if (!Number.isFinite(value) || value < 0) {
        entryIssue = {
          field: key,
          message: label + " needs a number of zero or more.",
        };
        break;
      }
      if (
        (key === "won" || key === "decided") &&
        !Number.isSafeInteger(value)
      ) {
        entryIssue = {
          field: key,
          message:
            "Enter a whole, nonnegative count for " + label.toLowerCase() + ".",
        };
        break;
      }
    }
    const outcome = entryIssue || compute(values);
    for (const input of inputs) {
      input.setAttribute(
        "aria-invalid",
        String(outcome.field === input.dataset.num),
      );
    }
    panel.querySelectorAll("[data-out]").forEach((el) => {
      el.textContent = outcome.results?.[el.dataset.out] ?? "—";
    });
    panel.querySelector("[data-error]").textContent = outcome.message || "";
  }
  panel.querySelector("[data-reset-calc]")?.addEventListener("click", () => {
    for (const input of inputs) input.value = input.defaultValue;
    calculate();
  });
  panel.addEventListener("input", calculate);
  calculate();
});
for (const form of document.querySelectorAll("[data-inquiry]")) {
  const topic = form.elements.namedItem("topic");
  const params = new URLSearchParams(location.search);
  const requested = params.get("topic");
  if (
    topic instanceof HTMLSelectElement &&
    [...topic.options].some((option) => option.value === requested)
  ) {
    topic.value = requested;
    topic.selectedOptions[0].defaultSelected = true;
  }
  const workflow = form.elements.namedItem("workflow");
  const interest = params.get("workflow");
  if (
    interest &&
    workflow instanceof HTMLSelectElement &&
    [...workflow.options].some((option) => option.value === interest)
  ) {
    workflow.value = interest;
    workflow.selectedOptions[0].defaultSelected = true;
    workflow.disabled = false;
    workflow.closest("[data-workflow-field]").hidden = false;
  }
  const status = form.querySelector("[data-feedback]");
  const quote = form.querySelector("[data-quote-fields]");
  if (quote) {
    const plan = form.elements.namedItem("plan");
    const integration = form.elements.namedItem("integration");
    const integrationField = form.querySelector("[data-integration-field]");
    function selectRequestedOption(select, forTopic) {
      if (!select || requested !== forTopic) return;
      const chosen = params.get(select.name);
      if (
        chosen &&
        [...select.options].some((option) => option.value === chosen)
      ) {
        select.value = chosen;
        select.selectedOptions[0].defaultSelected = true;
      }
    }
    selectRequestedOption(plan, "Pricing");
    selectRequestedOption(integration, "Integrations");
    const formTitle = form.querySelector("h2");
    const submit = form.querySelector("[type=submit]");
    const contact = form.closest(".contactgrid");
    const heading = contact.querySelector("h1");
    const intro = contact.querySelector(".lead");
    const original = [
      formTitle.textContent,
      submit.textContent,
      heading.textContent,
      intro.textContent,
    ];
    function showTopicFields() {
      const pricing = topic.value === "Pricing";
      const discussingTool = integration && topic.value === "Integrations";
      quote.hidden = quote.disabled = !pricing;
      if (integration) {
        integration.disabled = integrationField.hidden = !discussingTool;
      }
      formTitle.textContent = pricing
        ? plan.value
          ? "Request " + plan.value + " pricing"
          : "Ask about pricing"
        : original[0];
      submit.textContent = pricing ? "Send pricing request" : original[1];
      heading.textContent = pricing
        ? "Get pricing for your team."
        : original[2];
      intro.textContent = pricing
        ? "Choose a plan or ask us to help you compare. If you know how many people need access, include that with your request."
        : original[3];
      if (discussingTool) {
        formTitle.textContent = integration.value
          ? "Discuss " + integration.value
          : "Discuss an integration";
        heading.textContent = "Walk through an integration.";
        intro.textContent = document.body.classList.contains("docs")
          ? "Choose the tool your team uses and the document you want to prepare or update in OuterDoc."
          : "Choose the tool your team uses and tell us which job record you want to follow through Contractor Suite.";
      }
      if (topic.value === "Implementation and migration") {
        heading.textContent = "Plan your Contractor Suite rollout.";
        intro.textContent =
          "Tell us who will join the first bid review and which cost book, proposal or active job you want to bring.";
        formTitle.textContent = "Request a setup walkthrough";
        submit.textContent = "Send setup request";
      }
    }
    topic.addEventListener("change", showTopicFields);
    plan.addEventListener("change", showTopicFields);
    integration?.addEventListener("change", showTopicFields);
    form.addEventListener("reset", () => queueMicrotask(showTopicFields));
    showTopicFields();
  }
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const button = form.querySelector("button[type=submit],button:not([type])");
    if (button.disabled) return;
    button.disabled = true;
    status.textContent = "Saving your request…";
    try {
      const payload = Object.fromEntries(new FormData(form));
      const response = await fetch(form.action, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(20000),
      });
      if (!response.ok) throw new Error("Unable to save request");
      const data = await response.json();
      if (!data.saved) throw new Error("Request not confirmed");
      form.reset();
      if (payload.kind === "newsletter") {
        status.textContent = "Your subscription request has been received.";
      } else {
        const requestType =
          { "Workspace access": "workspace access", Pricing: "pricing" }[
            payload.topic
          ] || "demo";
        status.textContent = `Your ${requestType} request has been received. The team can follow up at ${payload.email.trim()}.`;
      }
    } catch {
      status.textContent = "We couldn’t confirm receipt. Retry or contact ";
      const a = document.createElement("a");
      a.href = "mailto:info@outersuite.com";
      a.textContent = "info@outersuite.com";
      status.append(a, ".");
    } finally {
      button.disabled = false;
    }
  });
}
document.querySelectorAll("[data-map]").forEach((map) => {
  const readout = map.querySelector("[data-map-readout]");
  const rest = readout.textContent;
  for (const state of map.querySelectorAll("[data-tip]")) {
    const show = () => (readout.textContent = state.dataset.tip);
    state.addEventListener("pointerenter", show);
    state.addEventListener("focus", show);
    state.addEventListener("pointerleave", () => (readout.textContent = rest));
  }
});

// ---------------------------------------------------------------- /glossary filter (pages_hubs.py, pages-resources-gl.css)
// /glossary: filter the terms as you type. Without this script the box stays hidden and every term shows.
(() => {
  const box = document.querySelector('[data-gl-search]');
  if (!box) return;
  const input = box.querySelector('#gl-q');
  const clear = box.querySelector('[data-gl-clear]');
  const status = box.querySelector('[data-gl-status]');
  const empty = box.querySelector('[data-gl-empty]');
  const reset = box.querySelector('[data-gl-reset]');
  const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '');
  const stages = [...document.querySelectorAll('.rs-gl-stage')].map((section) => ({
    section,
    extras: [...section.querySelectorAll('.rs-gl-top-row .rs-gl-shot, .rs-gl-example, .rs-gl-see')],
    terms: [...section.querySelectorAll('.rs-gl-term')].map((el) => ({
      el,
      name: fold(el.querySelector('dt').textContent),
      text: fold(el.textContent),
    })),
  }));
  const index = document.getElementById('a-to-z');
  const base = status.textContent;
  box.hidden = false;

  function run() {
    const raw = input.value.trim();
    const words = fold(raw).split(/\s+/).filter(Boolean);
    // Each word has to start a word in the term or its definition, so "lien" finds lien waiver but not "client".
    const tests = words.map((w) => new RegExp('(^|[^a-z0-9])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    let shown = 0;
    for (const st of stages) {
      let n = 0;
      for (const t of st.terms) {
        const hit = tests.every((re) => re.test(t.text));
        t.el.hidden = !hit;
        if (hit) n++;
      }
      st.section.hidden = n === 0;
      for (const x of st.extras) x.hidden = words.length > 0;
      shown += n;
    }
    document.body.classList.toggle('gl-filtering', words.length > 0);
    if (index) index.hidden = words.length > 0;
    clear.hidden = !words.length;
    empty.hidden = shown > 0;
    status.textContent = words.length ? `${shown} ${shown === 1 ? 'term matches' : 'terms match'} “${raw}”` : base;
  }

  let timer;
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 80); });
  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && input.value) { input.value = ''; run(); }
  });
  const wipe = () => { input.value = ''; run(); input.focus(); };
  clear.addEventListener('click', wipe);
  reset.addEventListener('click', wipe);
  const q = new URLSearchParams(location.search).get('q');
  if (q) { input.value = q; run(); }
})();
