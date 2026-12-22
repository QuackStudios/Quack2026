const showcase = document.querySelector(".growth-showcase");
const heroViewport = document.querySelector(".b-hero");
const entryBlend = document.querySelector(".growth-entry-blend");
const heroSize = new ResizeObserver(([entry]) => {
  entryBlend.style.setProperty("--hero-height", `${entry.contentRect.height}px`);
});
heroSize.observe(heroViewport);

const selectors = showcase.querySelector(".growth-selectors");
const buttons = [...selectors.querySelectorAll("[data-growth]")];
const cards = buttons.map(({ dataset }) => showcase.querySelector(`[data-card="${dataset.growth}"]`));
const status = showcase.querySelector(".growth-status");
const positions = ["centre", "right", "left"];

function selectCard(index, announce = true) {
  showcase.dataset.active = buttons[index].dataset.growth;
  buttons.forEach((button, position) => {
    const active = position === index;
    button.setAttribute("aria-pressed", String(active));
    cards[position].dataset.position = positions[(position - index + cards.length) % cards.length];
  });
  if (announce) status.textContent = `${buttons[index].textContent.trim()} is centred.`;
}

buttons.forEach((button, index) => {
  button.disabled = false;
  button.addEventListener("click", () => selectCard(index));
});

selectors.addEventListener("keydown", (event) => {
  const index = buttons.indexOf(event.target);
  if (index < 0) return;
  let next;
  switch (event.key) {
    case "ArrowLeft": next = (index + buttons.length - 1) % buttons.length; break;
    case "ArrowRight": next = (index + 1) % buttons.length; break;
    case "Home": next = 0; break;
    case "End": next = buttons.length - 1; break;
    default: return;
  }
  event.preventDefault();
  selectCard(next);
  buttons[next].focus();
});

selectCard(1, false);
