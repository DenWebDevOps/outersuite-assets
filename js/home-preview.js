// /home-preview: the "works with" slots swap one at a time, and the job record fills in as the stages scroll past.
// Without script the strip shows its first tools and every record field is visible; with reduced motion nothing rotates.
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Logo slots: every 2.4s one slot (never the same one twice running) fades to a tool not already showing.
  var list = document.querySelector("[data-hp-rotate]");
  var pool = document.getElementById("hp-logo-pool");
  if (list && pool && !reduce) {
    var all = Array.prototype.slice.call(pool.content.children);
    var slots = Array.prototype.slice.call(list.children);
    var last = -1;
    list.classList.add("is-live");
    var tick = function () {
      if (document.hidden) return;
      var key = function (el) { return el.getAttribute("data-name") || el.textContent; };
      var showing = slots.map(function (s) { return key(s.firstElementChild); });
      var free = all.filter(function (l) { return showing.indexOf(key(l)) < 0; });
      if (!free.length) return;
      var i;
      do { i = Math.floor(Math.random() * slots.length); } while (i === last && slots.length > 1);
      last = i;
      var slot = slots[i];
      var next = free[Math.floor(Math.random() * free.length)].cloneNode(true);
      var old = slot.firstElementChild;
      next.classList.add("is-in");
      slot.appendChild(next);
      old.classList.add("is-out");
      setTimeout(function () { next.classList.remove("is-in"); }, 30);
      setTimeout(function () { if (old.parentNode) old.parentNode.removeChild(old); }, 700);
    };
    setInterval(tick, parseInt(list.getAttribute("data-hp-every") || "2400", 10));  // v5: 1900 ms
  }

  // v2. Reveal: headings and bands fade up once, the first time they come into view.
  var reveals = document.querySelectorAll("[data-hp2-reveal]");
  if (reveals.length && "IntersectionObserver" in window && !reduce) {
    document.body.classList.add("hp2-armed");
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); rio.unobserve(en.target); }
      });
    }, { threshold: 0.15 });
    reveals.forEach(function (el) { rio.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  // v2. Tabs (outcome rows and seats): click or arrow keys; [data-hp2-auto] plays through while in view until someone picks one.
  document.querySelectorAll("[data-hp2-tabs]").forEach(function (box) {
    var tabs = Array.prototype.slice.call(box.querySelectorAll('[role="tab"]'));
    if (!tabs.length) return;
    var auto = parseInt(box.getAttribute("data-hp2-auto") || "0", 10);
    var timer = null, current = 0, stopped = false, visible = false;
    if (auto) box.style.setProperty("--hp2-auto", auto / 1000 + "s");
    function show(i, focus) {
      current = (i + tabs.length) % tabs.length;
      tabs.forEach(function (t, n) {
        var on = n === current;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
      if (focus) tabs[current].focus();
      if (auto && !stopped) restart();
    }
    function restart() {
      clearTimeout(timer);
      box.classList.remove("is-playing");
      if (!visible || stopped || reduce) return;
      void box.offsetWidth;
      box.classList.add("is-playing");
      timer = setTimeout(function () { show(current + 1); }, auto);
    }
    function stop() { stopped = true; clearTimeout(timer); box.classList.remove("is-playing"); }
    tabs.forEach(function (t, n) {
      t.addEventListener("click", function () { stop(); show(n); });
      t.addEventListener("keydown", function (ev) {
        var k = ev.key, vertical = t.parentElement.getAttribute("aria-orientation") === "vertical";
        var next = vertical ? "ArrowDown" : "ArrowRight", prev = vertical ? "ArrowUp" : "ArrowLeft";
        if (k === next || k === prev || k === "Home" || k === "End") {
          ev.preventDefault(); stop();
          show(k === "Home" ? 0 : k === "End" ? tabs.length - 1 : current + (k === next ? 1 : -1), true);
        }
      });
    });
    if (auto && "IntersectionObserver" in window && !reduce) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) restart(); else { clearTimeout(timer); box.classList.remove("is-playing"); }
      }, { threshold: 0.3 }).observe(box);
    }
  });

  // v2. Agent rail: arrow buttons page it; mouse drag scrolls it (touch scrolls natively).
  document.querySelectorAll("[data-hp2-rail]").forEach(function (rail) {
    var sec = rail.closest("section");
    function page(dir) {
      var card = rail.querySelector("li");
      var step = card ? card.getBoundingClientRect().width + 20 : 320;
      rail.scrollBy({ left: dir * step * Math.max(1, Math.floor(rail.clientWidth / step) - 1), behavior: reduce ? "auto" : "smooth" });
    }
    var p = sec && sec.querySelector("[data-hp2-prev]"), n = sec && sec.querySelector("[data-hp2-next]");
    if (p) p.addEventListener("click", function () { page(-1); });
    if (n) n.addEventListener("click", function () { page(1); });
    var down = false, startX = 0, startL = 0, moved = false;
    rail.addEventListener("pointerdown", function (ev) {
      if (ev.pointerType !== "mouse") return;
      down = true; moved = false; startX = ev.clientX; startL = rail.scrollLeft;
    });
    window.addEventListener("pointermove", function (ev) {
      if (!down) return;
      var dx = ev.clientX - startX;
      if (Math.abs(dx) > 4) { moved = true; rail.classList.add("is-dragging"); }
      rail.scrollLeft = startL - dx;
    });
    window.addEventListener("pointerup", function () { down = false; rail.classList.remove("is-dragging"); });
  });
  // v3. Counts: the network numbers count up once, the first time they come into view.
  var counts = document.querySelectorAll("[data-hp3-count]");
  if (counts.length && "IntersectionObserver" in window && !reduce) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        cio.unobserve(en.target);
        var el = en.target, text = el.getAttribute("data-hp3-count");
        var target = parseInt(text.replace(/[^0-9]/g, ""), 10), suffix = text.replace(/[0-9,]/g, "");
        if (!target) return;
        var start = null;
        function step(ts) {
          if (start === null) start = ts;
          var p = Math.min(1, (ts - start) / 1400), v = Math.round(target * (1 - Math.pow(1 - p, 3)));
          el.textContent = v.toLocaleString("en-US") + suffix;
          if (p < 1) requestAnimationFrame(step); else el.textContent = text;
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.4 });
    counts.forEach(function (el) { cio.observe(el); });
  }
})();

// v5 (Dec 12 2026, r35). The hero tour: the seven app scenes play in the order work moves, and in each one a cursor
// clicks through its steps (data-h5-step); the scene gets is-s1, is-s2, is-s3 as it goes. Picking an app plays that
// scene and stops the autoplay. The window is designed at 1240 x 680 and scaled down to fit narrow screens.
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("[data-h5-tour]").forEach(function (tour) {
    var tabs = Array.prototype.slice.call(tour.querySelectorAll('.h5-flow [role="tab"]'));
    var scenes = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
    var app = tour.querySelector(".h5-app"), fit = tour.querySelector(".h5-fit"), cur = tour.querySelector(".h5-cursor");
    var rail = Array.prototype.slice.call(tour.querySelectorAll(".h5-rail [data-h5-app]"));
    var idx = 0, timers = [], auto = true, visible = true, pending = false, scale = 1;
    var step = tour.hasAttribute("data-h5-loop") ? 0 : 1, first = parseInt(tour.getAttribute("data-h5-start") || "0", 10) || 0;
    function size() {
      scale = Math.min(1, fit.clientWidth / 1240);
      app.style.transform = scale < 1 ? "scale(" + scale + ")" : "";
      fit.style.height = Math.round(680 * scale) + "px";
    }
    size();
    window.addEventListener("resize", size);
    function later(ms, fn) { timers.push(setTimeout(fn, ms)); }
    function point(el) {
      var a = app.getBoundingClientRect(), r = el.getBoundingClientRect();
      var x = (r.left - a.left + Math.min(r.width * 0.5, 70)) / scale, y = (r.top - a.top + r.height * 0.6) / scale;
      cur.style.transform = "translate(" + Math.round(x) + "px," + Math.round(y) + "px)";
    }
    function show(i) {
      timers.forEach(clearTimeout); timers = []; pending = false;
      idx = (i + tabs.length) % tabs.length;
      tabs.forEach(function (t, n) {
        var on = n === idx;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        scenes[n].hidden = !on;
        scenes[n].classList.remove("is-s1", "is-s2", "is-s3", "is-s4", "is-s5", "is-s6");
        if (rail[n]) rail[n].classList.toggle("is-on", on);
      });
      var row = tabs[idx].parentElement; // pass 5: on phones keep the selected tab in view (horizontal only, never the page)
      while (row && row !== tour && row.scrollWidth <= row.clientWidth + 1) row = row.parentElement;
      if (row && row !== tour) {
        var tl = tabs[idx].offsetLeft - row.offsetLeft, left = Math.max(0, tl - (row.clientWidth - tabs[idx].offsetWidth) / 2);
        if (row.scrollTo) row.scrollTo({ left: left, behavior: reduce ? "auto" : "smooth" }); else row.scrollLeft = left;
      }
      var sc = scenes[idx];
      var steps = Array.prototype.slice.call(sc.querySelectorAll("[data-h5-step]")).sort(function (a, b) {
        return a.getAttribute("data-h5-step") - b.getAttribute("data-h5-step");
      });
      cur.classList.remove("is-on");
      tour.classList.remove("is-playing");
      if (reduce) { steps.forEach(function (el) { sc.classList.add("is-s" + el.getAttribute("data-h5-step")); }); return; }
      var t = 1100;
      steps.forEach(function (el) {
        var n = el.getAttribute("data-h5-step");
        later(t, function () { cur.classList.add("is-on"); point(el); });
        later(t + 950, function () { cur.classList.add("is-click"); el.classList.add("is-pressed"); });
        later(t + 1200, function () { cur.classList.remove("is-click"); el.classList.remove("is-pressed"); sc.classList.add("is-s" + n); });
        t += 2800;
      });
      later(t, function () { cur.classList.remove("is-on"); });
      var total = t + 1900;
      tabs[idx].style.setProperty("--h5-t", total + "ms");
      if (!auto) return;
      void tour.offsetWidth;
      tour.classList.add("is-playing");
      later(total, function () { if (visible && !document.hidden) show(idx + step); else pending = true; });
    }
    tabs.forEach(function (t, n) {
      t.addEventListener("click", function () { auto = false; show(n); });
      t.addEventListener("keydown", function (ev) {
        if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
        ev.preventDefault(); auto = false;
        show(idx + (ev.key === "ArrowRight" ? 1 : -1));
        tabs[idx].focus();
      });
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) {
        visible = en[0].isIntersecting;
        if (visible && pending) show(idx + step);
      }, { threshold: 0.25 }).observe(fit);
    }
    document.addEventListener("visibilitychange", function () { if (!document.hidden && pending && visible) show(idx + step); });
    show(first);
  });
})();
