"use strict";

const get = id => document.getElementById(id);
const lenses = [...document.querySelectorAll(".lenses button")];
function switchLens(active) {
  for (const button of lenses) {
    button.setAttribute("aria-pressed", String(button === active));
    get(button.getAttribute("aria-controls")).hidden = button !== active;
  }
}
if (lenses.length) {
  for (const button of lenses) {
    button.addEventListener("click", () => switchLens(button));
  }
  switchLens(lenses[0]);
}

if (get("clear")) {
  const checks = [...document.querySelectorAll(".check input")];
  function countAnswers() {
    const count = checks.filter(box => box.checked).length;
    get("check-count").textContent = count + " / " + checks.length;
    document.querySelector("progress").value = count;
    get("clear").disabled = !count;
  }
  for (const box of checks) box.addEventListener("change", countAnswers);
  get("clear").addEventListener("click", () => {
    for (const box of checks) box.checked = false;
    countAnswers();
  });
  window.addEventListener("pageshow", countAnswers);
  countAnswers();
}

if (get("contradiction")) {
  const form = get("contradiction");
  const output = get("pairing");
  form.addEventListener("input", () => { output.value = ""; });
  form.addEventListener("submit", event => {
    event.preventDefault();
    const values = [];
    for (const field of form.querySelectorAll("input")) {
      const value = field.value.trim().replace(/[.!?,;]+$/, "").trim();
      if (!value) {
        field.value = "";
        field.reportValidity();
        return;
      }
      values.push(value);
    }
    const [action, benefit, cost] = values;
    output.value = `Если ${action}, то ${benefit}, но ${cost}.\n\nКак сохранить выигрыш и избежать потери?`;
    output.scrollIntoView({block: "nearest"});
  });
}

if (get("scale")) {
  const viewport = document.querySelector(".scan");
  const scan = viewport.querySelector("img");
  let zoom = 100;
  function resize(next) {
    // Keep the part being read in the centre of the viewport.
    const x = (viewport.scrollLeft + viewport.clientWidth / 2) / scan.clientWidth;
    const y = (viewport.scrollTop + viewport.clientHeight / 2) / scan.clientHeight;
    zoom = next;
    scan.style.width = zoom + "%";
    viewport.scrollLeft = x * scan.clientWidth - viewport.clientWidth / 2;
    viewport.scrollTop = y * scan.clientHeight - viewport.clientHeight / 2;
    get("scale").textContent = zoom + "%";
    get("minus").disabled = zoom === 100;
    get("plus").disabled = zoom === 400;
  }
  get("minus").addEventListener("click", () => resize(zoom - 50));
  get("plus").addEventListener("click", () => resize(zoom + 50));
  get("scale").addEventListener("click", () => resize(100));
  get("minus").disabled = true;
}
