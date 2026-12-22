const story = document.querySelector(".automation-story");
const viewport = story.querySelector(".automation-viewport");
const scenario = story.querySelector(".automation-scenario");
const modules = [...story.querySelectorAll(".automation-module")];
const steps = [...story.querySelectorAll(".automation-step")];
const segments = [...story.querySelectorAll(".automation-segment")];
const pulse = story.querySelector(".automation-pulse");
const status = story.querySelector(".automation-status");
const statusTitle = story.querySelector("[data-execution-title]");
const statusDetail = story.querySelector("[data-execution-detail]");
const statusLabel = story.querySelector("[data-execution-label]");
const statusIcon = story.querySelector(".automation-status-icon use");
const announcements = story.querySelector(".automation-live");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

const timing = [
  { start: 0.10, end: 0.24, point: 100, output: "Website form received. The submission is ready to send to the CRM." },
  { start: 0.25, end: 0.39, point: 300, output: "The workflow matched an existing contact and updated their CRM record." },
  { start: 0.40, end: 0.59, point: 500, output: "Example rule: commercial fit-out + Brisbane routes the enquiry to the sales team." },
  { start: 0.60, end: 0.79, point: 700, output: "Email sent: “Thanks for your enquiry. Choose a time if you’d like to talk.”" },
  { start: 0.80, end: 0.94, point: 900, output: "The customer chose a time. The confirmed call is in the calendar and the team was notified." },
];

let pinned = false;
let mode = "waiting";
let active = -1;
let inspected = 0;

function writeStatus(state, detail) {
  status.dataset.execution = state;
  if (state === "complete") {
    statusTitle.textContent = "Workflow completed";
    statusLabel.textContent = "Complete";
    statusIcon.setAttribute("href", "#automation-check");
  } else if (state === "processing") {
    statusTitle.textContent = "Processing workflow";
    statusLabel.textContent = "Running";
    statusIcon.setAttribute("href", "#automation-bolt");
  } else {
    statusTitle.textContent = "Waiting for trigger";
    statusLabel.textContent = "Ready";
    statusIcon.setAttribute("href", "#automation-bolt");
  }
  statusDetail.textContent = detail;
}

function updateModules() {
  modules.forEach((module, index) => {
    const selected = pinned ? (mode === "complete" && index === inspected) : index === inspected;
    module.disabled = pinned && mode !== "complete";
    module.setAttribute("aria-pressed", String(selected));
    module.toggleAttribute("data-current", mode === "processing" && index === active);
    module.toggleAttribute("data-done", mode === "complete" || index < active);
    steps[index].toggleAttribute("data-selected", index === inspected);
  });
}

function updateExecution(stage, state) {
  if (stage === active && state === mode) return;
  active = stage;
  mode = state;
  inspected = Math.max(0, stage);
  updateModules();
  writeStatus(state, timing[stage]?.output ?? "A website enquiry starts this example workflow.");
}

function showStatic() {
  pinned = false;
  active = -1;
  inspected = 0;
  mode = "waiting";
  story.classList.toggle("is-reduced", reducedMotion.matches);
  for (const segment of segments) segment.style.removeProperty("stroke-dashoffset");
  pulse.style.removeProperty("opacity");
  pulse.style.removeProperty("transform");
  updateModules();
  writeStatus(mode, "A website enquiry starts this example workflow.");
}

function inspectModule(index) {
  if (modules[index].disabled) return;
  if (pinned) {
    inspected = index;
    updateModules();
    writeStatus("complete", timing[index].output);
  } else {
    updateExecution(index, index === timing.length - 1 ? "complete" : "processing");
    segments.forEach((segment, position) => {
      segment.style.strokeDashoffset = position <= index ? "0" : "100";
    });
    pulse.style.transform = `translateX(${timing[index].point / 10}%)`;
    pulse.style.opacity = "1";
  }
  announcements.textContent = timing[index].output;
}

modules.forEach((module, index) => module.addEventListener("click", () => inspectModule(index)));
story.querySelector(".automation-modules").addEventListener("keydown", (event) => {
  const current = modules.indexOf(event.target);
  if (current < 0 || event.target.disabled) return;
  let next;
  switch (event.key) {
    case "ArrowLeft": next = (current + modules.length - 1) % modules.length; break;
    case "ArrowRight": next = (current + 1) % modules.length; break;
    case "Home": next = 0; break;
    case "End": next = modules.length - 1; break;
    default: return;
  }
  event.preventDefault();
  inspectModule(next);
  modules[next].focus();
});

story.classList.add("is-interactive");
showStatic();
reducedMotion.addEventListener("change", () => {
  story.classList.toggle("is-reduced", reducedMotion.matches);
});

function setupScroll() {
  const { gsap, ScrollTrigger } = window;
  gsap.matchMedia().add("(min-width: 1180px) and (min-height: 740px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
    showStatic();
    pinned = true;
    story.classList.add("is-pinned");
    updateModules();

    const timeline = gsap.timeline({
      scrollTrigger: {
        id: "automation",
        trigger: story,
        pin: viewport,
        pinSpacing: true,
        start: "top top",
        end: () => "+=" + Math.round(viewport.clientHeight * 1.48),
        scrub: true,
        invalidateOnRefresh: true,
      },
    });
    timeline
      .set(steps, { opacity: 0, y: 14 }, 0)
      .set(segments, { strokeDashoffset: 100 }, 0)
      .set(pulse, { xPercent: 0.6, opacity: 0 }, 0)
      .fromTo(scenario, { y: 19, scale: .965, opacity: .78 }, { y: 0, scale: 1, opacity: 1, duration: .12, ease: "power2.out" }, 0)
      .to({}, { duration: .06 }, .94);

    timing.forEach(({ start, end, point }, index) => {
      timeline
        .to(segments[index], { strokeDashoffset: 0, duration: end - start, ease: "none" }, start)
        .to(pulse, { xPercent: point / 10, opacity: 1, duration: end - start, ease: "none" }, start)
        .to(steps[index], { opacity: 1, y: 0, duration: .09, ease: "power2.out" }, start + .025);
    });
    timeline.eventCallback("onUpdate", () => {
      const progress = timeline.progress();
      const stage = timing.findLastIndex(({ start }) => progress >= start);
      updateExecution(stage, progress >= .94 ? "complete" : stage < 0 ? "waiting" : "processing");
    });
    ScrollTrigger.refresh();

    return () => {
      story.classList.remove("is-pinned");
      showStatic();
    };
  });
}

if (window.ScrollTrigger?.getById("hero")) setupScroll();
else window.addEventListener("quack:scroll-ready", setupScroll, { once: true });
