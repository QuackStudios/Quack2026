"use strict";

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
const chapters = [...document.querySelectorAll(".service-chapter")];
const navLinks = [...document.querySelectorAll("[data-chapter]")];
const depthScenes = [...document.querySelectorAll("[data-depth]")];
let scrollFrame = 0;

function updateScroll() {
  scrollFrame = 0;
  const height = window.innerHeight;
  const threshold = Math.min(height * .36, 290);
  let current = "";

  for (const chapter of chapters) {
    if (chapter.getBoundingClientRect().top <= threshold) current = chapter.id;
  }
  for (const link of navLinks) {
    if (link.dataset.chapter === current) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  }

  if (reducedMotion.matches) return;
  for (const scene of depthScenes) {
    const rect = scene.getBoundingClientRect();
    if (rect.bottom <= 0 || rect.top >= height) continue;
    const distance = (height / 2 - rect.top - rect.height / 2) / height;
    scene.style.setProperty("--scene-drift", `${distance * 43}px`);
    scene.style.setProperty("--scene-scroll-yaw", `${distance * 15}deg`);
  }
}

function scheduleScroll() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
}

window.addEventListener("scroll", scheduleScroll, { passive: true });
window.addEventListener("resize", scheduleScroll);
window.addEventListener("pageshow", scheduleScroll);
updateScroll();

function resetPointer(scene) {
  scene.style.removeProperty("--scene-x");
  scene.style.removeProperty("--scene-y");
}

for (const scene of depthScenes) {
  const panel = scene.closest(".chapter-stage, .service-hero");
  if (!panel) continue;
  panel.addEventListener("pointermove", (event) => {
    if (!finePointer.matches || reducedMotion.matches || event.pointerType !== "mouse") return;
    const { left, top, width, height } = panel.getBoundingClientRect();
    scene.style.setProperty("--scene-x", `${((event.clientX - left) / width - .5) * 15}deg`);
    scene.style.setProperty("--scene-y", `${((event.clientY - top) / height - .5) * -10}deg`);
  });
  panel.addEventListener("pointerleave", () => resetPointer(scene));
}

reducedMotion.addEventListener("change", () => {
  for (const scene of depthScenes) {
    resetPointer(scene);
    scene.style.removeProperty("--scene-drift");
    scene.style.removeProperty("--scene-scroll-yaw");
  }
  scheduleScroll();
});

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.classList.add("is-in-view");
      observer.unobserve(target);
    }
  }, { threshold: .22 });
  document.querySelectorAll(".chapter-stage").forEach((stage) => observer.observe(stage));
}

function bindModes(name, scene) {
  const controls = [...document.querySelectorAll(`[data-${name}]`)];
  for (const button of controls) {
    button.addEventListener("click", () => {
      scene.dataset.mode = button.dataset[name];
      for (const control of controls) control.setAttribute("aria-pressed", String(control === button));
    });
  }
  controls[0].parentElement.hidden = false;
}

bindModes("build", document.querySelector(".build-scene"));
bindModes("search", document.querySelector(".search-world"));

const flowButton = document.querySelector("[data-run-flow]");
const flowScene = document.querySelector(".flow-world");
const flowSteps = [...document.querySelectorAll("[data-flow-step]")];
const flowOwner = document.querySelector("[data-flow-owner]");
const flowState = document.querySelector("[data-flow-state]");
const outcomes = [
  ["Unassigned", "Enquiry received"],
  ["Unassigned", "Project fit confirmed"],
  ["Sales team", "Follow-up sent"],
  ["Sales team", "Consultation booked"],
];
const pause = (delay) => new Promise(resolve => setTimeout(resolve, delay));

flowButton.addEventListener("click", async () => {
  flowButton.disabled = true;
  for (const [index, [owner, state]] of outcomes.entries()) {
    flowScene.style.setProperty("--flow-progress", (index + 1) / outcomes.length);
    flowSteps.forEach((step, position) => {
      step.classList.toggle("is-current", position === index);
      step.classList.toggle("is-complete", position <= index);
    });
    flowOwner.textContent = owner;
    flowState.textContent = state;
    if (!reducedMotion.matches && index < outcomes.length - 1) await pause(760);
  }
  flowButton.firstChild.textContent = "Replay example ";
  flowButton.disabled = false;
});
flowButton.hidden = false;

const careButton = document.querySelector("[data-run-care]");
const careChecks = [...document.querySelectorAll("[data-care-check]")];
const careStatus = document.querySelector("[data-care-status]");

careButton.addEventListener("click", async () => {
  careButton.disabled = true;
  careStatus.textContent = "Running simulated check";
  for (const check of careChecks) {
    check.textContent = "Pending";
    check.classList.remove("is-complete");
  }
  for (const check of careChecks) {
    if (!reducedMotion.matches) await pause(380);
    check.textContent = "✓ Example passed";
    check.classList.add("is-complete");
  }
  careStatus.textContent = "Simulation complete";
  careButton.firstChild.textContent = "Repeat check ";
  careButton.disabled = false;
});
careButton.hidden = false;
