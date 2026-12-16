(() => {
  const planner = document.querySelector(".precon-desk");
  const calendar = planner.querySelector("[data-calendar]");
  const startInput = calendar.querySelector("[type=datetime-local]");
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  calendar.querySelector("[data-local-zone]").textContent = zone ? "(" + zone.replaceAll("_", " ") + ")" : "(local time)";
  calendar.hidden = false;
  startInput.addEventListener("input", () => startInput.setCustomValidity(""));

  function calendarText(value) {
    return value.replaceAll("\\", "\\\\").replace(/\r\n|\r|\n/g, "\\n").replaceAll(",", "\\,").replaceAll(";", "\\;");
  }
  function stamp(date) {
    return date.toISOString().slice(0,19).replace(/[-:]/g, "") + "Z";
  }
  function foldLine(line) {
    const encoder = new TextEncoder();
    let result = "", length = 0;
    for (const character of line) {
      const bytes = encoder.encode(character).length;
      if (length + bytes > 75) {
        result += "\r\n ";
        length = 1;
      }
      result += character;
      length += bytes;
    }
    return result;
  }
  calendar.querySelector("form").addEventListener("submit", event => {
    event.preventDefault();
    const local = startInput.value;
    const start = new Date(local);
    // Local daylight-saving transitions can skip an otherwise valid clock time.
    const parts = local.slice(0,16).split(/[-T:]/).map(Number);
    const actual = [start.getFullYear(), start.getMonth()+1, start.getDate(), start.getHours(), start.getMinutes()];
    if (!Number.isFinite(start.getTime()) || parts.length !== 5 || parts.some((number,i) => number !== actual[i])) {
      startInput.setCustomValidity("Choose a valid local date and time.");
      startInput.reportValidity();
      return;
    }
    const audience = planner.querySelector("[name=meet-audience]:checked").value;
    const minutes = planner.querySelector("[name=meet-duration]:checked").value;
    const card = document.getElementById("agenda-" + audience + "-" + minutes);
    const end = new Date(start.getTime() + Number(minutes) * 60000);
    if (start.getUTCFullYear() < 1 || end.getUTCFullYear() > 9999) {
      startInput.setCustomValidity("Choose a meeting date within the four-digit calendar year range.");
      startInput.reportValidity();
      return;
    }
    const topics = [...card.querySelectorAll("li")].map(row => [
      row.querySelector("span").textContent, row.querySelector("h4").textContent, row.querySelector("p").textContent
    ].join(" / "));
    const description = [
      "Illustrative job: Lakeline Commons", "Participants: " + card.querySelector("[data-people]").textContent,
      "", ...topics, "", "Next action: " + card.querySelector(".precon-next p").textContent
    ].join("\n");
    const lines = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//OuterSuite//Contractor Suite//EN", "BEGIN:VEVENT",
      "UID:" + crypto.randomUUID() + "@outersuite.example", "DTSTAMP:" + stamp(new Date()),
      "DTSTART:" + stamp(start), "DTEND:" + stamp(end), "STATUS:TENTATIVE",
      "SUMMARY:" + calendarText("Lakeline Commons - " + card.querySelector("h3").textContent),
      "DESCRIPTION:" + calendarText(description), "END:VEVENT", "END:VCALENDAR"
    ];
    downloadFile(new Blob([lines.map(foldLine).join("\r\n") + "\r\n"], {type:"text/calendar;charset=utf-8"}), "lakeline-" + audience + "-" + minutes + "-minute-meeting.ics");
  });
})();
