// OuterDoc time calculator: the visitor's own numbers, summed in the browser. Nothing is sent.
(function () {
  var form = document.querySelector("[data-od-calc]");
  if (!form) return;
  function val(key) {
    var input = form.querySelector('[data-odc="' + key + '"]');
    var n = parseFloat(input && input.value);
    return isFinite(n) && n > 0 ? n : 0;
  }
  function fmt(n) {
    return Math.round(n).toLocaleString("en-US");
  }
  function update() {
    var perBid = val("pricing") + val("drawings") + val("pages") + val("context") + val("revisions") * val("revhours");
    var month = val("bids") * perBid;
    var year = month * 12;
    form.querySelector('[data-odc-out="month"]').textContent = fmt(month);
    form.querySelector('[data-odc-out="year"]').textContent = fmt(year);
    form.querySelector('[data-odc-out="cost"]').textContent = "$" + fmt(year * val("rate"));
  }
  form.addEventListener("input", update);
  form.addEventListener("submit", function (event) { event.preventDefault(); });
  update();
})();
