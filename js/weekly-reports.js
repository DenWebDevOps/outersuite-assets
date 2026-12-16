/* Webflow build: report PDFs live on the Webflow CDN; paths are looked up here. */
var OS_WEEKLY_FILES = {"/assets/weekly-reports/portfolio-margin-work-cash.pdf":"https://cdn.prod.website-files.com/6b1f76b92ecc045b577eaf33/6b228ca7f1b9a0b02105fda9_portfolio-margin-work-cash.pdf","/assets/weekly-reports/riverside-progress-timing-change.pdf":"https://cdn.prod.website-files.com/6b1f76b92ecc045b577eaf33/6b228ca72f1452857595ad26_riverside-progress-timing-change.pdf","/assets/weekly-reports/portfolio-margin.pdf":"https://cdn.prod.website-files.com/6b1f76b92ecc045b577eaf33/6b228cfa4231a8ce50644638_portfolio-margin.pdf","/assets/weekly-reports/portfolio-work.pdf":"https://cdn.prod.website-files.com/6b1f76b92ecc045b577eaf33/6b228cfb41f75dce433efe9d_portfolio-work.pdf","/assets/weekly-reports/portfolio-cash.pdf":"https://cdn.prod.website-files.com/6b1f76b92ecc045b577eaf33/6b228cfcf1b9a0b021062a9d_portfolio-cash.pdf","/assets/weekly-reports/portfolio-margin-work.pdf":"https://cdn.prod.website-files.com/6b1f76b92ecc045b577eaf33/6b228cfc6fe4707db985c80b_portfolio-margin-work.pdf","/assets/weekly-reports/portfolio-margin-cash.pdf":"https://cdn.prod.website-files.com/6b1f76b92ecc045b577eaf33/6b228cfdbf46e0b6b16c1651_portfolio-margin-cash.pdf","/assets/weekly-reports/portfolio-work-cash.pdf":"https://cdn.prod.website-files.com/6b1f76b92ecc045b577eaf33/6b228cfdecea781640ab8590_portfolio-work-cash.pdf","/assets/weekly-reports/riverside-progress.pdf":"https://cdn.prod.website-files.com/6b1f76b92ecc045b577eaf33/6b228cfede374c78a6b56273_riverside-progress.pdf","/assets/weekly-reports/riverside-progress-timing.pdf":"https://cdn.prod.website-files.com/6b1f76b92ecc045b577eaf33/6b228cfecf5bc902dc2d5b54_riverside-progress-timing.pdf","/assets/weekly-reports/riverside-progress-change.pdf":"https://cdn.prod.website-files.com/6b1f76b92ecc045b577eaf33/6b228cfeec17beb9a6456331_riverside-progress-change.pdf"};
for (const panel of document.querySelectorAll("[data-week-panel]")) {
  const choices = panel.querySelector("[data-week-choices]");
  const checks = [...choices.querySelectorAll("input")];
  const topics = [...panel.querySelectorAll("[data-week-topic]")];
  const file = panel.querySelector("[data-week-file]");
  const next = panel.querySelector("[data-week-next]");
  function prepare() {
    const selected = new Set(checks.filter(box => box.checked).map(box => box.value));
    const included = [];
    for (const topic of topics) {
      const key = topic.dataset.weekTopic;
      topic.hidden = key !== "progress" && !selected.has(key);
      if (!topic.hidden) included.push(key);
    }
    const empty = included.length === 0;
    file.hidden = empty;
    next.disabled = empty;
    panel.querySelector("[data-week-empty]").hidden = !empty;
    if (empty) file.removeAttribute("href");
    else file.href = (function (p) { return OS_WEEKLY_FILES[p] || p; })("/assets/weekly-reports/" + panel.dataset.weekPanel + "-" + included.join("-") + ".pdf");
    panel.querySelector("[data-week-status]").textContent =
      included.length + (included.length === 1 ? " topic in the PDF" : " topics in the PDF");
  }
  choices.hidden = false;
  choices.addEventListener("change", prepare);
  prepare();
}
