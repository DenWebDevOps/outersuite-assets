// OuterDoc hero scenes: draws the thread from a figure in the source card to the same figure on the page.
(function () {
  var NS = "http://www.w3.org/2000/svg";
  function mid(r, o) { return { x: r.left + r.width / 2 - o.left, y: r.top + r.height / 2 - o.top }; }
  function draw(sc) {
    var svg = sc.querySelector(".sc-thread"), a = sc.querySelector("[data-from]"), b = sc.querySelector("[data-to]");
    if (!svg || !a || !b) return;
    var o = sc.getBoundingClientRect(), ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    if (!o.width || !ra.width || !rb.width) return;
    svg.setAttribute("viewBox", "0 0 " + o.width + " " + o.height);
    var stacked = rb.top > ra.bottom + 6 && rb.left < ra.right;
    var x1, y1, x2, y2, d, up = false;
    if (stacked) {
      var gx = o.width - 4;
      x1 = ra.right - o.left + 3; y1 = mid(ra, o).y; x2 = rb.right - o.left + 4; y2 = mid(rb, o).y;
      d = "M" + x1 + " " + y1 + " C" + gx + " " + y1 + " " + gx + " " + y2 + " " + x2 + " " + y2;
    } else if (rb.left < ra.right + 30 && rb.bottom < ra.top) {
      up = true;
      x1 = ra.right - o.left + 3; y1 = mid(ra, o).y; x2 = mid(rb, o).x; y2 = rb.bottom - o.top + 3;
      var h = (y1 - y2) * 0.55, out = Math.min(o.width - 6, Math.max(x1 + 70, x2 + 40));
      d = "M" + x1 + " " + y1 + " C" + out + " " + y1 + " " + x2 + " " + (y2 + h) + " " + x2 + " " + y2;
    } else {
      x1 = ra.right - o.left + 3; y1 = mid(ra, o).y; x2 = rb.left - o.left - 4; y2 = mid(rb, o).y;
      var k = Math.max(36, (x2 - x1) * 0.5);
      d = "M" + x1 + " " + y1 + " C" + (x1 + k) + " " + y1 + " " + (x2 - k) + " " + y2 + " " + x2 + " " + y2;
    }
    var path = svg.querySelector("path"), c1 = svg.querySelectorAll("circle")[0], c2 = svg.querySelectorAll("circle")[1];
    if (!path) {
      path = document.createElementNS(NS, "path"); c1 = document.createElementNS(NS, "circle"); c2 = document.createElementNS(NS, "circle");
      c1.setAttribute("r", "4"); c2.setAttribute("r", "5"); c2.setAttribute("class", "end");
      svg.appendChild(path); svg.appendChild(c1); svg.appendChild(c2);
    }
    path.setAttribute("d", d);
    c1.setAttribute("cx", x1); c1.setAttribute("cy", y1); c2.setAttribute("cx", x2); c2.setAttribute("cy", y2);
    var tag = sc.querySelector(".sc-tag");
    var src = sc.querySelector(".sc-src");
    if (tag && stacked && src) {
      tag.style.left = Math.max(4, o.width - tag.offsetWidth - 22) + "px";
      tag.style.top = (src.getBoundingClientRect().bottom - o.top + 5) + "px";
    } else if (tag) {
      var cx = up ? (x1 + x2) / 2 + 14 : (x1 + x2) / 2 - tag.offsetWidth / 2;
      tag.style.left = Math.max(4, Math.min(o.width - tag.offsetWidth - 4, cx)) + "px";
      tag.style.top = Math.max(4, (y1 + y2) / 2 + 10) + "px";
    }
    if (!sc.classList.contains("sc-drawn")) sc.classList.add("sc-drawn");
  }
  function all() { Array.prototype.forEach.call(document.querySelectorAll(".sc"), draw); }
  function burst() {
    var start = performance.now();
    (function tick(t) { all(); if (t - start < 1800) requestAnimationFrame(tick); })(start);
  }
  window.addEventListener("resize", all);
  window.addEventListener("load", burst);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(all);
  if ("MutationObserver" in window) {
    Array.prototype.forEach.call(document.querySelectorAll(".sc"), function (sc) {
      new MutationObserver(burst).observe(sc, { attributes: true, attributeFilter: ["class"] });
    });
  }
  burst();
})();
