// /tools: construction calculators (source/pages_tools.py). Every calculator is a [data-rs-calc] card with
// [data-rs-in] text inputs (formatted with thousand separators) and [data-rs-out] results. The math for markup,
// roofing squares and win rate is the same as the earlier calculators in site.js. Nothing is stored or sent.
(() => {
  const cards = document.querySelectorAll("[data-rs-calc]");
  if (!cards.length) return;

  const usd0 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  const usd2 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const num1 = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
  const num2 = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
  const money = (v) => (v < 0 ? "(" + usd0.format(-v) + ")" : usd0.format(v));
  const pct = (ratio) => (100 * ratio).toFixed(1) + "%";
  const tooBig = { message: "The result is too large to display. Check the numbers you entered." };
  const finite = (...values) => values.every(Number.isFinite);
  // Sane ranges by input kind (round 11): a waste allowance of 99,999,999% or a $1e15 job is a typo, not a job.
  const MAX = {
    money: [1e10, "$10,000,000,000"], signed: [1e10, "$10,000,000,000"], pct: [100, "100%"], sf: [1e7, "10,000,000 SF"],
    count: [1e6, "1,000,000"], hours: [8784, "8,784 hours (a full year)"], rate: [1000, "$1,000 an hour"], per100: [100, "$100"],
  };

  // ---------------------------------------------------------------- calculators
  function markup({ cost, margin }) {
    if (cost === 0) return { field: "cost", message: "Enter a job cost greater than zero to calculate a selling price." };
    if (margin >= 100) return { field: "margin", message: "Enter a gross margin below 100%." };
    const price = cost / (1 - margin / 100);
    if (!finite(price)) return tooBig;
    return {
      results: {
        price: usd0.format(price),
        markupPct: (100 * (margin / (100 - margin))).toFixed(1) + "%",
        profit: usd0.format(price - cost),
      },
    };
  }

  function changeOrder({ cost, overhead, profit, bond }) {
    if (cost === 0) return { field: "cost", message: "Enter the direct cost of the change: labor, material, equipment and subcontract." };
    for (const [key, value, name] of [["overhead", overhead, "Overhead"], ["profit", profit, "Profit"], ["bond", bond, "Bond and insurance"]]) {
      if (value > 100) return { field: key, message: name + " should be 100% or less." };
    }
    const ohAmt = cost * (overhead / 100);
    const profitAmt = (cost + ohAmt) * (profit / 100);
    const bondAmt = (cost + ohAmt + profitAmt) * (bond / 100);
    const price = cost + ohAmt + profitAmt + bondAmt;
    if (!finite(price)) return tooBig;
    return {
      results: {
        price: usd0.format(price),
        ohAmt: usd0.format(ohAmt),
        profitAmt: usd0.format(profitAmt),
        bondAmt: usd0.format(bondAmt),
        effective: pct(price / cost - 1),
      },
    };
  }

  function squares({ area, waste }) {
    const base = area / 100;
    const total = base * (1 + waste / 100);
    if (!finite(total)) return { message: "The resulting roof area is too large to display. Check the area and waste allowance." };
    return { results: { base: num1.format(base), total: num1.format(total), wasteSq: num1.format(total - base) } };
  }

  function jobsForTarget(target, average) {
    if (target === 0) return 0;
    const targetCents = Math.round(target * 100);
    const averageCents = Math.round(average * 100);
    if (
      Number.isSafeInteger(targetCents) && Number.isSafeInteger(averageCents) && averageCents > 0 &&
      targetCents / 100 === target && averageCents / 100 === average
    ) {
      // Integer cents, so a target such as $0.07 at $0.01 per job is exactly seven jobs.
      const centsPerJob = BigInt(averageCents);
      return Number((BigInt(targetCents) + centsPerJob - 1n) / centsPerJob);
    }
    return Math.ceil(target / average);
  }

  function winRate({ won, decided, target, avg }) {
    if (won > decided) {
      return { field: "won", message: "Bids won cannot exceed bids decided. Count both wins and losses in bids decided." };
    }
    if (target > 0 && avg === 0) return { field: "avg", message: "Enter a positive average job size for a positive revenue target." };
    const jobs = jobsForTarget(target, avg);
    if (!Number.isSafeInteger(jobs)) {
      return { message: "The projected job count is too large to display accurately. Check the target and average job size." };
    }
    const results = {
      rate: decided ? ((won / decided) * 100).toFixed(1) + "%" : "No history",
      perWin: won ? num1.format(decided / won) : "No wins yet",
      jobs: num1.format(jobs),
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
      return { results, message, warn: true };
    }
    // Round up the exact ratio of whole counts.
    const wins = BigInt(won);
    results.bids = num1.format((BigInt(jobs) * BigInt(decided) + wins - 1n) / wins);
    return { results };
  }

  function payApp({ contract, changes, completed, stored, retainage, previous }) {
    const sumToDate = contract + changes;
    if (!(sumToDate > 0)) return { field: "contract", message: "The contract sum to date (original plus approved changes) needs to be greater than zero." };
    if (retainage > 100) return { field: "retainage", message: "Retainage should be 100% or less." };
    const completedStored = completed + stored;
    const retainageAmt = completedStored * (retainage / 100);
    const earned = completedStored - retainageAmt;
    const due = earned - previous;
    const balance = sumToDate - earned;
    if (!finite(due, balance)) return tooBig;
    const out = {
      results: {
        due: money(due),
        sumToDate: money(sumToDate),
        completedStored: money(completedStored),
        retainageAmt: money(retainageAmt),
        earned: money(earned),
        balance: money(balance),
      },
    };
    if (completedStored > sumToDate) {
      out.warn = true;
      out.field = "completed";
      out.message = "Completed and stored is more than the contract sum to date. Check for change orders that are not approved yet.";
    } else if (due < 0) {
      out.warn = true;
      out.field = "previous";
      out.message = "Previous certificates are more than earned less retainage, so this application shows a credit.";
    }
    return out;
  }

  function wip({ contract, estCost, costToDate, billed }) {
    if (contract === 0) return { field: "contract", message: "Enter the contract amount, including approved change orders." };
    if (estCost === 0) return { field: "estCost", message: "Enter the estimated total cost at completion to work out percent complete." };
    if (costToDate > estCost) {
      return { field: "costToDate", message: "Cost to date is more than the estimated total cost. Raise the estimate to the current forecast first." };
    }
    const complete = costToDate / estCost;
    const earned = contract * complete;
    const diff = billed - earned;
    const gp = contract - estCost;
    if (!finite(earned, diff)) return tooBig;
    const rounded = Math.round(diff);
    const position = rounded > 0 ? usd0.format(rounded) + " over billed" : rounded < 0 ? usd0.format(-rounded) + " under billed" : "$0, billed even";
    const out = {
      results: {
        position,
        pct: pct(complete),
        earned: usd0.format(earned),
        billedPct: pct(billed / contract),
        toComplete: usd0.format(estCost - costToDate),
        gp: gp >= 0 ? usd0.format(gp) + " (" + pct(gp / contract) + ")" : money(gp) + " loss",
      },
    };
    if (billed > contract) {
      out.warn = true;
      out.field = "billed";
      out.message = "Billed to date is more than the contract amount. Check for change orders that are not in the contract yet.";
    } else if (gp < 0) {
      out.warn = true;
      out.field = "estCost";
      out.message = "The forecast cost is more than the contract, a loss of " + usd0.format(-gp) + ". Most contractors book the whole forecast loss now, not as the job progresses.";
    }
    return out;
  }

  function overhead({ overhead, direct, labor, net }) {
    if (direct === 0) return { field: "direct", message: "Enter the annual direct job cost: labor, material, equipment and subcontracts charged to jobs." };
    if (labor > direct) return { field: "labor", message: "Direct labor is part of direct job cost, so it cannot be larger than direct cost." };
    if (net >= 100) return { field: "net", message: "Enter a net profit target below 100%." };
    const rateCost = overhead / direct;
    const breakeven = overhead / (direct + overhead);
    // Revenue that covers direct cost and overhead and leaves the net profit target.
    const revenue = (direct + overhead) / (1 - net / 100);
    if (!finite(rateCost, breakeven, revenue)) return tooBig;
    return {
      results: {
        rateCost: pct(rateCost),
        rateLabor: labor > 0 ? pct(overhead / labor) : "No labor entered",
        breakeven: pct(breakeven),
        margin: pct((revenue - direct) / revenue),
        markup: pct(revenue / direct - 1),
      },
    };
  }

  function laborBurden({ wage, taxes, comp, benefits, paid, billable }) {
    if (paid === 0) return { field: "paid", message: "Enter the hours paid in a year, including holidays and paid time off." };
    if (billable === 0) return { field: "billable", message: "Enter the hours a year that can be charged to jobs." };
    if (billable > paid) return { field: "billable", message: "Billable hours cannot be more than paid hours." };
    if (taxes > 100) return { field: "taxes", message: "Payroll taxes should be 100% or less." };
    const wages = wage * paid;
    const annual = wages + wages * (taxes / 100) + (wages / 100) * comp + benefits * paid;
    const rate = annual / billable;
    if (!finite(annual, rate)) return tooBig;
    return {
      results: {
        rate: usd2.format(rate),
        burden: wage > 0 ? pct(rate / wage - 1) : "No base wage",
        annual: usd0.format(annual),
        nonbill: num2.format(paid - billable),
      },
    };
  }

  const COMPUTE = {
    markup,
    "change-order": changeOrder,
    squares,
    winrate: winRate,
    "pay-app": payApp,
    wip,
    overhead,
    "labor-burden": laborBurden,
  };

  // ---------------------------------------------------------------- inputs
  function parse(input) {
    const raw = input.value.replace(/[\s,$%]/g, "");
    if (raw === "") return { empty: true };
    if (!/^-?(\d+\.?\d*|\.\d+)$/.test(raw)) return { value: NaN };
    return { value: Number(raw) };
  }

  function format(input) {
    const { value } = parse(input);
    if (!Number.isFinite(value)) return;
    const kind = input.dataset.kind;
    if (kind === "rate" || kind === "per100") input.value = value.toFixed(2);
    else input.value = num2.format(value);
  }

  function labelOf(input) {
    const label = input.labels && input.labels[0];
    return label ? label.firstChild.textContent.trim() : input.dataset.rsIn;
  }

  for (const card of cards) {
    const compute = COMPUTE[card.dataset.rsCalc];
    if (!compute) continue;
    const inputs = [...card.querySelectorAll("[data-rs-in]")];
    const outputs = [...card.querySelectorAll("[data-rs-out]")];
    const msg = card.querySelector("[data-rs-msg]");
    const reset = card.querySelector("[data-rs-reset]");

    function calculate() {
      const values = {};
      let outcome;
      for (const input of inputs) {
        const key = input.dataset.rsIn;
        const kind = input.dataset.kind;
        const name = labelOf(input);
        const { empty, value } = parse(input);
        if (empty) { outcome = { field: key, message: "Enter a value for " + name.toLowerCase() + "." }; break; }
        if (!Number.isFinite(value)) { outcome = { field: key, message: name + " needs a number, such as 1,250 or 12.5." }; break; }
        if (value < 0 && kind !== "signed") { outcome = { field: key, message: name + " needs a number of zero or more." }; break; }
        if (kind === "count" && !Number.isSafeInteger(value)) { outcome = { field: key, message: "Enter a whole number for " + name.toLowerCase() + "." }; break; }
        const cap = MAX[kind];
        if (cap && Math.abs(value) > cap[0]) { outcome = { field: key, message: name + " should be " + cap[1] + " or less." }; break; }
        values[key] = value;
      }
      outcome = outcome || compute(values);
      for (const input of inputs) input.setAttribute("aria-invalid", String(!outcome.warn && outcome.field === input.dataset.rsIn));
      for (const out of outputs) out.textContent = outcome.results?.[out.dataset.rsOut] ?? "—";
      msg.textContent = outcome.message || "";
      msg.hidden = !outcome.message;
      msg.classList.toggle("rs-calc-warn", !!outcome.warn);
      card.classList.toggle("rs-calc-bad", !outcome.results);
      if (reset) reset.disabled = inputs.every((input) => input.value === input.defaultValue);
    }

    let timer;
    card.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(calculate, 120);
    });
    for (const input of inputs) {
      input.addEventListener("blur", () => {
        format(input);
        calculate();
      });
    }
    if (reset) {
      reset.hidden = false;
      reset.addEventListener("click", () => {
        for (const input of inputs) input.value = input.defaultValue;
        calculate();
        inputs[0].focus();
      });
    }
    calculate();
  }

  // ---------------------------------------------------------------- jump nav: mark the calculator in view
  const links = [...document.querySelectorAll(".rs-calc-jl")];
  if (links.length && "IntersectionObserver" in window) {
    const byId = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
    const seen = new Map();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) seen.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
      let best = null;
      let ratio = 0;
      for (const [id, r] of seen) if (r > ratio) { best = id; ratio = r; }
      for (const [id, a] of byId) {
        if (id === best) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      }
    }, { rootMargin: "-80px 0px -35% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] });
    for (const id of byId.keys()) {
      const target = document.getElementById(id);
      if (target) observer.observe(target);
    }
  }
})();
