const story = document.querySelector(".workflow-story");
const viewport = story.querySelector(".workflow-viewport");
const app = story.querySelector(".workflow-app");
const board = story.querySelector("#workflow-board");
const columns = [...board.querySelectorAll(".workflow-column")];
const stageButtons = columns.map((column) => column.querySelector(".workflow-stage"));
const leadLists = columns.map((column) => column.querySelector(".workflow-leads"));
const alex = story.querySelector("#workflow-alex");
const leadCards = [...board.querySelectorAll("[data-lead]")];
const qualificationScores = new Map(leadCards.map((lead) => [
  lead.dataset.name,
  lead.querySelector(".workflow-score").textContent,
]));
const stageTitle = story.querySelector("[data-stage-title]");
const stageSummary = story.querySelector("[data-stage-summary]");
const listStage = story.querySelector("[data-workflow-list-stage]");
const activityItems = [...story.querySelectorAll("[data-activity]")];
const track = story.querySelector(".workflow-track-current");
const notices = [...story.querySelectorAll("[data-notice]")];
const profile = story.querySelector(".workflow-profile");
const fields = Object.fromEntries([...profile.querySelectorAll("[data-profile]")].map((el) => [el.dataset.profile, el]));
const outcome = story.querySelector(".workflow-outcome");
const mobileNav = story.querySelector(".workflow-mobile-stages");
const tabs = story.querySelector(".workflow-tabs");
const tabButtons = [...tabs.querySelectorAll("button")];
const panels = tabButtons.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
const replay = story.querySelector(".workflow-replay");
const replayLabel = replay.querySelector("span:last-child");
const replayIcon = replay.querySelector("use");
const announcements = story.querySelector(".workflow-live");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const mobileBoard = matchMedia("(max-width: 760px)");
const summaries = [
  "Alex’s website form creates a lead with its source and project details attached.",
  "The fit-out enquiry is checked for project fit and timing, then marked as qualified.",
  "Alex’s contact, source and project history are saved in the CRM and routed to the sales team.",
  "The sales team has a clear next action, and Alex receives a reply with a booking link.",
  "Alex picks a time. The booked call and its original enquiry stay connected.",
];
const checkpoints = [0, 0.18, 0.39, 0.61, 0.80];
const traceStops = [0.04, 0.25, 0.50, 0.75, 1];
const stageNotices = ["", "qualified", "crm", "followup", "booked"];
let step = -1;
let selectedLead = alex;
let hoveredLead = null;
let requestedProfile = false;
let workflowScroll;
let replayTimer;
let cardMove;
let lastProgress;

function setTrace(progress) {
  track.style.strokeDashoffset = String(100 * (1 - progress));
  mobileNav.style.setProperty("--workflow-progress", progress);
}

function setView(index) {
  tabButtons.forEach((tab, position) => {
    const active = position === index;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    panels[position].hidden = !active;
  });
}

function refreshProfile() {
  const lead = hoveredLead ?? selectedLead;
  const index = Number(lead.closest(".workflow-column").dataset.step);
  const { name, company, source } = lead.dataset;
  fields.initials.textContent = name.split(" ").map((part) => part[0]).join("");
  fields.name.textContent = name;
  fields.company.textContent = company;
  fields.source.textContent = source;
  fields.status.textContent = stageButtons[index].textContent.trim();
  fields.qualification.textContent = qualificationScores.get(name);
  fields.assigned.textContent = index >= 2 ? "Sales team" : "Unassigned";
  for (const card of leadCards) {
    card.setAttribute("aria-pressed", String(card === selectedLead));
  }
  profile.toggleAttribute("data-visible", requestedProfile || Boolean(hoveredLead) || step >= 2);
}

function renderStage(index, { animate = true, announce = false } = {}) {
  if (index === step) return;
  const canMove = animate && !reducedMotion.matches && !board.hidden && !mobileBoard.matches;
  const before = canMove ? alex.getBoundingClientRect() : null;
  cardMove?.cancel();
  step = index;
  hoveredLead = null;
  selectedLead = alex;
  requestedProfile = false;

  columns.forEach((column, position) => {
    const active = position === index;
    if (active) column.dataset.current = "true";
    else delete column.dataset.current;
    stageButtons[position].setAttribute("aria-pressed", String(active));
    mobileNav.children[position].setAttribute("aria-pressed", String(active));
  });
  leadLists[index].prepend(alex);
  if (before?.width) {
    const after = alex.getBoundingClientRect();
    const dx = before.x - after.x;
    const dy = before.y - after.y;
    if (dx || dy) cardMove = alex.animate(
      [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "translate(0, 0)" }],
      { duration: 340, easing: "cubic-bezier(.2,.75,.25,1)" },
    );
  }
  const label = stageButtons[index].textContent.trim();
  stageTitle.textContent = label;
  stageSummary.textContent = summaries[index];
  listStage.textContent = label;
  activityItems.forEach((item, position) => item.toggleAttribute("data-complete", position <= index));
  notices.forEach((notice) => notice.toggleAttribute("data-visible", notice.dataset.notice === stageNotices[index]));
  outcome.toggleAttribute("data-visible", index === 4);
  refreshProfile();
  if (announce) announcements.textContent = `${label}. ${summaries[index]}`;
}

function stopReplay() {
  if (!replayTimer) return;
  clearInterval(replayTimer);
  replayTimer = undefined;
  replayLabel.textContent = "Replay demo";
  replayIcon.setAttribute("href", "#growth-icon-play");
}

function selectStage(index) {
  renderStage(index, { announce: true });
  setTrace(traceStops[index]);
}

stageButtons.forEach((button, index) => {
  function activate() {
    stopReplay();
    selectStage(index);
  }
  button.disabled = false;
  button.addEventListener("click", activate);
  const mobile = document.createElement("button");
  mobile.type = "button";
  mobile.textContent = button.textContent.trim();
  mobile.addEventListener("click", activate);
  mobileNav.append(mobile);
});

for (const card of leadCards) card.disabled = false;
for (const cell of story.querySelectorAll("[data-list-score]")) {
  cell.textContent = qualificationScores.get(cell.dataset.listScore);
}

board.addEventListener("click", (event) => {
  const lead = event.target.closest("[data-lead]");
  if (!lead) return;
  selectedLead = lead;
  hoveredLead = null;
  requestedProfile = true;
  refreshProfile();
  announcements.textContent = `Showing details for ${lead.dataset.name}.`;
});

board.addEventListener("pointerover", (event) => {
  const lead = event.target.closest("[data-lead]");
  if (event.pointerType !== "mouse" || !lead || lead === hoveredLead) return;
  hoveredLead = lead;
  refreshProfile();
});

board.addEventListener("pointerout", (event) => {
  if (!hoveredLead || hoveredLead.contains(event.relatedTarget)) return;
  hoveredLead = null;
  refreshProfile();
});

tabButtons.forEach((tab, index) => tab.addEventListener("click", () => setView(index)));
tabs.addEventListener("keydown", (event) => {
  const current = tabButtons.indexOf(event.target);
  if (current < 0) return;
  let next;
  switch (event.key) {
    case "ArrowLeft": next = (current + tabButtons.length - 1) % tabButtons.length; break;
    case "ArrowRight": next = (current + 1) % tabButtons.length; break;
    case "Home": next = 0; break;
    case "End": next = tabButtons.length - 1; break;
    default: return;
  }
  event.preventDefault();
  setView(next);
  tabButtons[next].focus();
});

replay.addEventListener("click", () => {
  if (replayTimer) {
    stopReplay();
    return;
  }
  setView(0);
  if (!workflowScroll?.isActive && app.getBoundingClientRect().top > innerHeight * .62) {
    app.scrollIntoView({ behavior: "instant", block: "start" });
  }
  selectStage(0);
  replayLabel.textContent = "Stop replay";
  replayIcon.setAttribute("href", "#growth-icon-stop");
  replayTimer = setInterval(() => {
    if (step >= checkpoints.length - 1) stopReplay();
    else selectStage(step + 1);
  }, 1350);
});

tabs.hidden = false;
replay.hidden = false;
for (const el of [profile, outcome, ...notices]) el.hidden = false;
story.classList.add("workflow-ready");
renderStage(0, { animate: false });

function setupScroll() {
  const { gsap, ScrollTrigger } = window;
  gsap.matchMedia().add("(min-width: 1180px) and (min-height: 740px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
    story.classList.add("is-pinned");
    lastProgress = undefined;
    const timeline = gsap.timeline({
      scrollTrigger: {
        id: "workflow",
        trigger: story,
        pin: viewport,
        pinSpacing: true,
        start: "top top",
        end: () => "+=" + Math.round(viewport.clientHeight * 1.43),
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate(trigger) {
          const progress = trigger.progress;
          if (progress === lastProgress) return;
          lastProgress = progress;
          stopReplay();
          const index = checkpoints.findLastIndex((checkpoint) => progress >= checkpoint);
          renderStage(index);
          const interval = checkpoints[index + 1] - checkpoints[index];
          const advancement = interval ? (progress - checkpoints[index]) / interval : 0;
          const traceRange = (traceStops[index + 1] ?? 1) - traceStops[index];
          setTrace(traceStops[index] + advancement * traceRange);
        },
      },
    });
    timeline.fromTo(app, { y: 29, scale: .94, opacity: .82 }, { y: 0, scale: 1, opacity: 1, duration: .16, ease: "power2.out" })
      .to({}, { duration: .84 }, .16);
    workflowScroll = timeline.scrollTrigger;
    ScrollTrigger.refresh();

    return () => {
      story.classList.remove("is-pinned");
      workflowScroll = undefined;
      setTrace(traceStops[step]);
    };
  });
}

if (window.ScrollTrigger?.getById("hero")) setupScroll();
else window.addEventListener("quack:scroll-ready", setupScroll, { once: true });
