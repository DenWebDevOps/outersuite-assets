(() => {
  const consoleEl = document.querySelector("[data-activity-console]");
  if (!consoleEl) return;
  const nav = consoleEl.querySelector(".activity-tabs");
  const tabs = [...nav.querySelectorAll("[data-activity-tab]")];
  const defaultTab = tabs.find(tab => tab.hash === "#page-views");
  nav.setAttribute("role", "tablist");
  for (const tab of tabs) {
    const panel = document.getElementById(tab.hash.slice(1));
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panel.id);
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
    panel.tabIndex = 0;
  }
  function selectFromUrl() {
    const selected = tabs.find(tab => tab.hash === location.hash) || defaultTab;
    for (const tab of tabs) {
      const active = tab === selected;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.getAttribute("aria-controls")).hidden = !active;
    }
  }
  function selectTab(tab) {
    if (tab.hash !== location.hash) history.pushState(null, "", tab.hash);
    selectFromUrl();
    tab.focus();
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      selectTab(tab);
    });
    tab.addEventListener("keydown", event => {
      if (event.key === " ") {
        event.preventDefault();
        selectTab(tab);
        return;
      }
      const positions = { ArrowLeft: (index + tabs.length - 1) % tabs.length, ArrowRight: (index + 1) % tabs.length, Home: 0, End: tabs.length - 1 };
      if (!(event.key in positions)) return;
      event.preventDefault();
      selectTab(tabs[positions[event.key]]);
    });
  });
  window.addEventListener("hashchange", selectFromUrl);
  window.addEventListener("popstate", selectFromUrl);
  window.addEventListener("pageshow", selectFromUrl);
  selectFromUrl();
})();
