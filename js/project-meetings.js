(() => {
  const player = document.querySelector(".meeting-player audio");
  const rows = [...document.querySelectorAll("[data-meeting-cue]")];
  const message = document.querySelector("[data-meeting-message]");
  let current;
  let requestedStart = null;
  function seekWhenReady() {
    if (requestedStart === null || player.readyState < 1) return;
    if (requestedStart && (!player.seekable.length || player.seekable.end(player.seekable.length - 1) < requestedStart)) return;
    player.currentTime = requestedStart;
    requestedStart = null;
  }
  function markExcerpt() {
    const active = rows.filter(row => Number(row.dataset.meetingCue) <= player.currentTime).at(-1);
    if (current === active) return;
    if (current) current.removeAttribute("aria-current");
    if (active) active.setAttribute("aria-current", "true");
    current = active;
  }
  for (const row of rows) {
    const button = row.querySelector("[data-meeting-seek]");
    button.hidden = false;
    row.querySelector("[data-meeting-clock]").hidden = true;
    button.addEventListener("click", () => {
      message.textContent = "";
      requestedStart = Number(row.dataset.meetingCue);
      seekWhenReady();
      player.play().catch(error => {
        if (error.name !== "AbortError") message.textContent = "Playback is unavailable. The full transcript is below the player.";
      });
    });
  }
  player.addEventListener("timeupdate", markExcerpt);
  player.addEventListener("seeked", markExcerpt);
  for (const event of ["loadedmetadata", "canplay", "playing", "progress"]) player.addEventListener(event, seekWhenReady);
  document.querySelector("[data-meeting-form]").hidden = false;
  document.querySelector("[data-meeting-fallback]").hidden = true;
})();
