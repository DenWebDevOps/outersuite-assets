// Home page motion and tabs. Without this script, or with reduced motion, every
// element is shown in its final state and tabs still work as plain buttons.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canObserve = "IntersectionObserver" in window;
  const animate = !reduce && canObserve;

  // Tabs: one visible panel, optional auto-advance that stops on first use.
  for (const root of document.querySelectorAll("[data-hx-tabs]")) {
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
    let index = Math.max(0, tabs.findIndex((tab) => tab.getAttribute("aria-selected") === "true"));
    let timer = 0;
    const show = (next, focus) => {
      index = (next + tabs.length) % tabs.length;
      tabs.forEach((tab, i) => {
        const on = i === index;
        tab.setAttribute("aria-selected", String(on));
        tab.tabIndex = on ? 0 : -1;
        panels[i].hidden = !on;
        panels[i].classList.toggle("is-swapping", on);
      });
      if (focus) tabs[index].focus();
    };
    const stop = () => {
      clearInterval(timer);
      timer = 0;
      root.classList.remove("is-auto");
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => {
        stop();
        show(i);
      });
      tab.addEventListener("keydown", (event) => {
        // ARIA tabs pattern: arrows move to the next or previous tab (wrapping), Home and End to the first and last.
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
        const to = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : step ? i + step : null;
        if (to === null) return;
        event.preventDefault();
        stop();
        show(to, true);
      });
    });
    if (animate && root.hasAttribute("data-hx-auto")) {
      let used = false;
      root.addEventListener("pointerdown", () => (used = true), { once: true });
      root.addEventListener("focusin", () => (used = true), { once: true });
      new IntersectionObserver(
        ([entry]) => {
          if (used) return stop();
          if (entry.isIntersecting && !timer) {
            root.classList.add("is-auto");
            timer = setInterval(() => (used ? stop() : show(index + 1)), 7000);
          } else if (!entry.isIntersecting) stop();
        },
        { threshold: 0.35 },
      ).observe(root);
    }
  }

  if (!animate) return;
  document.documentElement.classList.add("hx-motion");

  // Reveal on scroll, with siblings staggered so grids cascade.
  const reveal = [...document.querySelectorAll(".hx-in")];
  for (const el of reveal) {
    const siblings = [...el.parentElement.children].filter((child) => child.classList.contains("hx-in"));
    el.style.setProperty("--hx-delay", `${Math.min(siblings.indexOf(el), 5) * 80}ms`);
  }
  const format = (value, el) =>
    (el.dataset.prefix || "") +
    value.toLocaleString("en-US", { maximumFractionDigits: +(el.dataset.decimals || 0), minimumFractionDigits: +(el.dataset.decimals || 0) }) +
    (el.dataset.suffix || "");
  const count = (el) => {
    const target = +el.dataset.count;
    const from = +(el.dataset.from || 0);
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 1100);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = format(from + (target - from) * eased, el);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const seen = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        // A tall block (tabs, the platform map) shows once 40px of it is on screen, not 20% of its height.
        if (!entry.isIntersecting || (entry.intersectionRatio < 0.2 && entry.intersectionRect.height < 40)) continue;
        const el = entry.target;
        seen.unobserve(el);
        el.classList.add("is-in");
        const delay = el.classList.contains("hx-stage") ? 1500 : 150;
        for (const number of el.matches("[data-count]") ? [el] : el.querySelectorAll("[data-count]"))
          setTimeout(() => count(number), el.classList.contains("hx-stage") ? 2300 : 200);
        if (el.classList.contains("hx-stage")) setTimeout(() => el.classList.add("is-done"), delay + 900);
      }
    },
    { threshold: [0, 0.02, 0.05, 0.1, 0.2], rootMargin: "0px 0px -6% 0px" },
  );
  for (const el of [...reveal, ...document.querySelectorAll(".hx-stage")]) seen.observe(el);

  // A jump past a block (fast fling, anchor link, full-page capture) never crosses a
  // threshold, so the observer stays silent and the block would stay invisible.
  // Show any plain reveal block whose top is already above the bottom of the screen.
  let queued = false;
  const sweep = () => {
    queued = false;
    for (const el of document.querySelectorAll(".hx-in:not(.is-in)"))
      if (el.getBoundingClientRect().top < innerHeight) {
        seen.unobserve(el);
        el.classList.add("is-in");
      }
  };
  addEventListener("scroll", () => {
    if (!queued) (queued = true), requestAnimationFrame(sweep);
  }, { passive: true });
  addEventListener("beforeprint", sweep);
})();

window.LV_SCRIPTS={"Sales pipeline by stage: $799,000 in three open bids (Northgate Plaza proposal sent, Lakeline Commons in pricing, Harbor Flats in estimating), early-stage leads, Cedar Point Lofts won in January and the work under contract": [["agent", "Drafting follow-ups for the three open bids", "r2", 1700], ["done", "Three follow-up emails drafted for review"], ["user", "Chris · Sales", "r2", "Reviewing the drafts"], ["done", "Follow-ups sent and next steps logged"]], "Bid board listing open invitations with due dates, addenda and status": [["agent", "Reading Addendum 02 for Lakeline Commons", "r1", 1800], ["set", "r1c3", "Addendum 02 reviewed"], ["done", "Two scope changes flagged for the estimator"], ["user", "Dana · Estimator", "r1", "Checking the Lakeline estimate"], ["chip", "r1c4", "Ready to submit", "ok"], ["done", "Lakeline Commons approved for Friday 2:00 PM"]], "GIS and plan set takeoff of Riverside Commons with the three measured roofs": [["blank", "map", "r1c2", "r2c2", "r3c2", "r1c3", "r2c3", "r3c3"], ["agent", "Tracing the three roof areas on the aerial imagery", "map", 300], ["trace", 1500], ["fill", "r1c2", "r2c2", "r3c2"], ["agent", "Checking each roof against the plan set", "note", 1100], ["fill", "r1c3", "r2c3", "r3c3"], ["done", "Three roofs measured, within 0.4% of the drawings"], ["user", "Dana · Estimator", "act", "Sending the quantities to the estimate"], ["done", "Quantities sent to the cost model"]], "Signed roofing proposal for Riverside Commons with three priced roofs and the contract sum": [["agent", "Checking the signed total against the estimate", "r4", 1700], ["done", "Total matches the estimate: $377,300"], ["agent", "Checking the signatures", "s2", 1200], ["done", "Signed by D. Whitfield March 4, 2026, then countersigned by N. Patel"], ["done", "Signed copy filed to Riverside Commons"]], "Drywall quote comparison for Lakeline Commons across four vendors": [["agent", "Levelling four quotes on the same scope", "card", 1700], ["agent", "Checking exclusions", "r1", 1300], ["done", "Lowest quote excludes patching"], ["user", "Dana · Estimator", "act", "Requesting the add price"], ["chip", "r1c3", "Add price requested", "info"], ["done", "Add price requested from Wrenfield Interiors"]], "Purchase requisition for roof membrane at Riverside Commons raised January 18, 2027, in buyer review before it was issued as PO-031-01": [["agent", "Comparing arrival with the crew date", "s3", 1600], ["done", "Arrives Jan 22, 2027, three days before the crew"], ["agent", "Checking the order lines against the budget", "r2", 1400], ["user", "Sam · Buyer", "r3", "Requesting the freight quote"], ["chip", "r3c3", "Quote requested", "info"], ["done", "Freight quote requested from Northline"]], "Job schedule for Foundry Commons as of January 31, 2027: three of six phases complete, metal decking in progress and curtain wall starting February 1": [["agent", "Reading today's daily report", "r3", 1700], ["done", "Steel erection complete. Decking under way since Jan 27"], ["user", "Luis · Superintendent", "act", "Updating the schedule"], ["chip", "r5c3", "Crew confirmed", "ok"], ["done", "Curtain wall crew confirmed for Feb 1"]], "Open project items for Foundry Commons with the person who owes the next action": [["agent", "Drafting follow-ups from the meeting recording", "r3", 1700], ["done", "Three follow-ups drafted"], ["user", "Priya · Project manager", "r3", "Assigning the follow-ups"], ["chip", "r3c4", "Assigned", "ok"], ["agent", "Checking CO-001 before work starts", "r1", 1300], ["done", "Owner signed January 20. Slab released to the schedule"]], "Job cost report for Foundry Commons by cost code with budget, committed, actual and forecast": [["blank", "r4c5", "r7c5", "s3"], ["agent", "Matching the supplier bill to the purchase order", "r4", 1700], ["fill", "r4c5", "r7c5", "s3"], ["done", "Bill matched. Metal decking actual is $26,000; cost to date $222,000"], ["agent", "Updating the forecast", "r7", 1300], ["done", "Forecast at finish $499,136, under budget"], ["user", "Ana · Accounting", "act", "Approving the bill"], ["done", "Approved and posted to the job"]], "Portfolio report listing open jobs with contract value, billed to date and progress": [["agent", "Building the weekly owner reports", "card", 1800], ["done", "Four reports drafted from the job record"], ["user", "Priya · Project manager", "act", "Reviewing and sending"], ["set", "s4", "0"], ["done", "Weekly reports sent to the owners"]], "Estimate for Riverside Commons priced from the measured roof areas": [["blank", "r1c3", "r1c4", "r2c3", "r2c4", "r3c3", "r3c4", "r4c4", "s2", "s3", "s4"], ["agent", "Applying cost book rates to the measured quantities", "card", 1300], ["fill", "r1c3", "r2c3", "r3c3"], ["fill", "r1c4", "r2c4", "r3c4"], ["agent", "Rolling up direct cost, markup and margin", "s4", 1200], ["fill", "s2", "r4c4", "s4", "s3"], ["done", "Priced at $377,300 with a 21.9% margin"], ["user", "Dana · Estimator", "act", "Approving the estimate"], ["done", "Approved. The proposal is built from this estimate"]]};
// Product screens that show work being done. Scripts come from live.py
// (window.LV_SCRIPTS, keyed by the screen's aria-label). With reduced motion
// the screens stay as built and the hero steps still switch on click.
(() => {
  const scripts = window.LV_SCRIPTS || {};
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const live = !reduce && "IntersectionObserver" in window;
  const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
  const make = (cls, html = "") => {
    const node = document.createElement("div");
    node.className = cls;
    node.innerHTML = html;
    return node;
  };
  const arrow =
    '<svg viewBox="0 0 16 20" aria-hidden="true"><path d="M1 1v15.5l4.2-3.9 2.7 6.1 2.6-1.1-2.7-6.1H13z"/></svg><b></b>';

  function player(app) {
    const steps = scripts[app.getAttribute("aria-label")];
    const inner = app.querySelector(".hx-app-in");
    const body = app.querySelector(".hx-app-body");
    if (!live || !steps || !inner || !body || app.closest("[data-lv-calm]")) return null;
    const original = body.innerHTML;
    app.classList.add("lv");
    const bar = make("lv-bar", '<span class="lv-ico"></span><span class="lv-n"></span><span class="lv-text"></span><span class="lv-on">Live</span>');
    const box = make("lv-box");
    const cursor = make("lv-cur", arrow);
    inner.append(bar, box, cursor);
    const text = bar.querySelector(".lv-text");
    const count = bar.querySelector(".lv-n");
    const total = steps.filter((step) => step[0] === "agent" || step[0] === "user").length;
    let at = 0;
    let run = 0;

    const target = (name) => {
      if (name === "act") return app.querySelector(".hx-app-head .act");
      if (name === "note") return body.querySelector(".hx-app-note");
      if (name === "map") return body.querySelector(".hx-app-gis figure");
      if (name === "card") return body.querySelector(".hx-app-card");
      let m = /^s(\d+)$/.exec(name);
      if (m) return body.querySelector(`.hx-app-stats div:nth-child(${m[1]})`);
      m = /^r(\d+)(?:c(\d+))?$/.exec(name);
      if (!m) return null;
      const row = body.querySelector(`tbody tr:nth-child(${m[1]})`);
      return row && m[2] ? row.querySelector(`td:nth-child(${m[2]})`) : row;
    };
    const value = (node) => (node && node.matches(".hx-app-stats div") ? node.querySelector("b") : node);
    const visible = (node) => node && node.getClientRects().length > 0;
    const say = (kind, words) => {
      if (kind === "work" || kind === "user") at = Math.min(at + 1, total);
      count.textContent = at && kind !== "idle" ? `Step ${at} of ${total}` : "";
      bar.dataset.kind = kind;
      text.textContent = words;
      if (text.animate && kind !== "idle")
        text.animate([{ opacity: 0, transform: "translateY(0.3em)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "ease-out" });
    };
    const frame = (node, kind) => {
      if (!visible(node)) return box.classList.remove("on");
      const a = inner.getBoundingClientRect();
      const b = node.getBoundingClientRect();
      box.style.cssText = `left:${b.left - a.left}px;top:${b.top - a.top}px;width:${b.width}px;height:${b.height}px`;
      box.className = `lv-box on ${kind}`;
    };
    const pop = (node) => {
      if (!node) return;
      node.classList.remove("lv-pop");
      void node.offsetWidth;
      node.classList.add("lv-pop");
    };
    const number = /^(\$?)([\d,]+(?:\.\d+)?)(%| SF| \/ SF)?$/;
    const write = (node, html) => {
      const m = number.exec(html);
      node.classList.add("lv-new");
      if (!m) {
        node.innerHTML = html;
        pop(node);
        return sleep(160);
      }
      const end = parseFloat(m[2].replace(/,/g, ""));
      const places = (m[2].split(".")[1] || "").length;
      const start = performance.now();
      const span = 700;
      return new Promise((done) => {
        const finish = () => {
          node.innerHTML = html;
          done();
        };
        const tick = (now) => {
          const part = Math.min(1, (now - start) / span);
          if (part >= 1 || !node.isConnected) return;
          const shown = (end * (1 - (1 - part) ** 3)).toLocaleString("en-US", {
            minimumFractionDigits: places,
            maximumFractionDigits: places,
          });
          node.textContent = m[1] + shown + (m[3] || "");
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        setTimeout(finish, span + 30);
      });
    };
    const reset = () => {
      body.innerHTML = original;
      box.className = "lv-box";
      cursor.className = "lv-cur";
      at = 0;
      bar.style.setProperty("--lv-p", "0");
      say("idle", "Up to date");
    };
    reset();

    const act = async (step, id) => {
      const [op, a, b, c] = step;
      if (op === "wait") return sleep(a);
      if (op === "blank") {
        for (const name of step.slice(1)) {
          if (name === "map") {
            const layer = body.querySelector(".hx-app-gis figure img + img");
            if (layer) layer.style.cssText = "clip-path:inset(0 100% 0 0)";
            continue;
          }
          const node = value(target(name));
          if (!node) continue;
          node.dataset.lv = node.innerHTML;
          node.innerHTML = '<span class="lv-dash">–</span>';
        }
        return;
      }
      if (op === "trace") {
        const figure = target("map");
        const layer = figure && figure.querySelector("img + img");
        if (!layer || !visible(figure)) return;
        box.classList.remove("on");
        const line = make("lv-line");
        figure.append(line);
        void line.offsetWidth;
        layer.style.cssText = `clip-path:inset(0);transition:clip-path ${a}ms linear`;
        line.style.cssText = `left:100%;transition:left ${a}ms linear`;
        await sleep(a + 150);
        line.remove();
        return;
      }
      if (op === "fill") {
        const nodes = step.slice(1).map((name) => value(target(name))).filter(Boolean);
        await Promise.all(nodes.map((node, i) => sleep(i * 150).then(() => write(node, node.dataset.lv || node.innerHTML))));
        return sleep(350);
      }
      if (op === "set") {
        const node = value(target(a));
        if (!node) return;
        node.innerHTML = b;
        node.classList.add("lv-new");
        pop(node);
        return sleep(450);
      }
      if (op === "chip") {
        const node = target(a);
        if (!node) return;
        node.innerHTML = `<span class="hx-chip ${c || ""}"></span>`;
        node.firstChild.textContent = b;
        node.classList.add("lv-new");
        pop(node.firstChild);
        return sleep(500);
      }
      if (op === "agent") {
        cursor.classList.remove("on");
        say("work", a);
        frame(target(b), "scan");
        return sleep(Math.max(c || 1400, 1100));
      }
      if (op === "done") {
        box.classList.remove("on");
        cursor.classList.remove("on");
        say("done", a);
        return sleep(2200);
      }
      if (op === "user") {
        const node = target(b);
        box.classList.remove("on");
        say("user", c ? `${a.split(" · ")[0]}: ${c}` : a);
        box.dataset.who = a;
        if (visible(node)) {
          frame(node, "pick");
          await sleep(1500);
          if (run !== id) return;
          if (node.classList.contains("act")) pop(node);
        }
        return sleep(450);
      }
    };

    return {
      async play(progress) {
        const id = ++run;
        reset();
        await sleep(800);
        for (let i = 0; i < steps.length; i++) {
          if (run !== id) return false;
          if (progress) progress((i + 1) / steps.length);
          bar.style.setProperty("--lv-p", (i + 1) / steps.length);
          await act(steps[i], id);
        }
        return run === id;
      },
      stop() {
        run++;
        reset();
      },
    };
  }

  // Hero: a row of steps, one screen each, played in order.
  const staged = new Set();
  for (const stage of document.querySelectorAll("[data-lv-stage]")) {
    const screens = [...stage.querySelectorAll(".lv-screen")];
    const buttons = [...stage.querySelectorAll(".lv-step")];
    const calm = stage.hasAttribute("data-lv-calm");
    const dwell = 7000;
    const still = async (button) => {
      await sleep(60);
      button.style.setProperty("--lv-done", "1");
      await sleep(dwell);
      return true;
    };
    const players = screens.map((screen) => {
      const app = screen.querySelector(".hx-app");
      staged.add(app);
      return player(app);
    });
    let index = 0;
    let token = 0;
    const show = (next) => {
      index = (next + screens.length) % screens.length;
      screens.forEach((screen, i) => screen.classList.toggle("on", i === index));
      buttons.forEach((button, i) => {
        button.setAttribute("aria-pressed", String(i === index));
        button.classList.toggle("past", i < index);
        button.style.setProperty("--lv-done", "0");
      });
    };
    const halt = () => {
      token++;
      players.forEach((p) => p && p.stop());
    };
    const go = async (from) => {
      halt();
      const id = token;
      show(from);
      while (token === id) {
        const button = buttons[index];
        const p = players[index];
        const done = p ? await p.play((part) => button.style.setProperty("--lv-done", part)) : await still(button);
        if (token !== id || !done) return;
        if (!calm) await sleep(index === screens.length - 1 ? 3500 : 1100);
        if (token !== id) return;
        show(index + 1);
      }
    };
    buttons.forEach((button, i) => button.addEventListener("click", () => (live ? go(i) : show(i))));
    if (!live) continue;
    stage.classList.add("is-live");
    new IntersectionObserver(([entry]) => (entry.isIntersecting ? go(index) : halt()), { threshold: 0.3 }).observe(stage);
  }

  if (!live) return;
  // Every other scripted screen plays while it is on screen.
  for (const app of document.querySelectorAll(".hx-app")) {
    if (staged.has(app) || app.closest("[data-lv-off]")) continue;
    const p = player(app);
    if (!p) continue;
    let token = 0;
    const loop = async () => {
      const id = ++token;
      while (token === id) {
        if (!(await p.play())) return;
        await sleep(4000);
      }
    };
    new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) return loop();
        token++;
        p.stop();
      },
      { threshold: 0.45 },
    ).observe(app);
  }
})();
