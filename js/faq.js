// /faq: search the questions and answers, keep the topic rail in step. Without this script every question shows.
(() => {
  const root = document.querySelector('[data-faq]');
  if (!root) return;
  const box = root.querySelector('[data-faq-search]');
  const input = root.querySelector('#faq-q');
  const clear = root.querySelector('[data-faq-clear]');
  const status = root.querySelector('[data-faq-status]');
  const empty = root.querySelector('[data-faq-empty]');
  const reset = root.querySelector('[data-faq-reset]');
  const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, '');
  const groups = [...root.querySelectorAll('[data-faq-group]')].map((section) => ({
    section,
    link: root.querySelector(`[data-faq-cat="${section.id}"]`),
    items: [...section.querySelectorAll('details')].map((d) => ({ d, text: fold(d.textContent), open: d.open })),
  }));
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  const base = status.textContent;
  box.hidden = false;

  function run() {
    const q = fold(input.value.trim());
    const words = q.split(/\s+/).filter(Boolean);
    // Each word has to start a word in the question or answer, so "lien" finds lien waivers but not "client".
    const tests = words.map((w) => new RegExp('(^|[^a-z0-9])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    let shown = 0;
    for (const g of groups) {
      let n = 0;
      for (const it of g.items) {
        const hit = tests.every((re) => re.test(it.text));
        it.d.hidden = !hit;
        if (words.length) it.d.open = hit && words.join('').length > 2;
        else it.d.open = it.open;
        if (hit) n++;
      }
      g.section.hidden = n === 0;
      if (g.link) {
        g.link.querySelector('[data-faq-count]').textContent = n;
        g.link.classList.toggle('is-empty', n === 0);
      }
      shown += n;
    }
    clear.hidden = !words.length;
    empty.hidden = shown > 0;
    status.textContent = words.length
      ? `${shown} of ${total} questions match “${input.value.trim()}”`
      : base;
  }

  // Remember which answers were open before a search, so clearing it puts the page back.
  for (const g of groups) for (const it of g.items) {
    it.d.addEventListener('toggle', () => { if (!input.value.trim()) it.open = it.d.open; });
  }
  input.addEventListener('input', run);
  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && input.value) { input.value = ''; run(); }
  });
  const wipe = () => { input.value = ''; run(); input.focus(); };
  clear.addEventListener('click', wipe);
  reset.addEventListener('click', wipe);

  // A link to one question (#does-it-replace-our-accounting-system) opens its answer.
  function openHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    const target = id && document.getElementById(id);
    if (target && target.tagName === 'DETAILS') {
      if (target.hidden) wipe();
      target.open = true;
    }
  }
  window.addEventListener('hashchange', openHash);
  openHash();

  // Mark the topic in view on the rail.
  if ('IntersectionObserver' in window) {
    const seen = new Map();
    const io = new IntersectionObserver((entries) => {
      for (const en of entries) seen.set(en.target, en.isIntersecting);
      const current = groups.find((g) => !g.section.hidden && seen.get(g.section));
      for (const g of groups) {
        if (!g.link) continue;
        if (g === current) {
          if (!g.link.hasAttribute('aria-current')) {
            g.link.setAttribute('aria-current', 'true');
            // On phones the topics are a sideways row of chips: keep the current one in view.
            const row = g.link.closest('ul');
            if (row && row.scrollWidth > row.clientWidth) row.scrollTo({ left: g.link.parentElement.offsetLeft - 16, behavior: 'smooth' });
          }
        } else g.link.removeAttribute('aria-current');
      }
    }, { rootMargin: '-15% 0px -70% 0px' });
    for (const g of groups) io.observe(g.section);
  }
})();
