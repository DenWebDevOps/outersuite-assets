const billChoices = document.querySelector(".accounting-bill .map-choices");
if (billChoices) {
  function selectIncomingBill() {
    const choice = [...billChoices.elements].find(input => location.hash === "#review-" + input.value);
    if (choice) choice.checked = true;
  }
  selectIncomingBill();
  window.addEventListener("hashchange", selectIncomingBill);
  billChoices.addEventListener("change", event => {
    if (location.hash.startsWith("#review-")) {
      history.replaceState(null, "", "#review-" + event.target.value);
    }
  });
}
