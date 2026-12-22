const clamp = (value) => Math.max(0, Math.min(1, value));
// Scroll stops within each chapter. The visual review gets six stops of its own.
const chapters = [
  ["overview"],
  [0, 1, 2, 3],
  ["intro", "conversion", "copy", "design", "ux", "seo"],
  ["desktop:design", "desktop:ux", "desktop:conversion", "mobile:design", "mobile:ux", "mobile:conversion"],
  ["current", "proposal", "test"],
  ["overview", "mobile", "backlinks"],
  [0, 1, 2],
];
const timeline = chapters.flatMap((cues, chapter) => cues.map(cue => ({ chapter, cue })));
const notes = {
  conversion: "Homepage capture: the enquiry action appears below the headline. Review its label and surrounding copy together.",
  copy: "The homepage introduces the studio through an image and a short headline. Check whether a visitor can infer the service and location from that first screen.",
  design: "Compare the desktop and mobile captures. Look for areas where the image crop sits behind the headline and may affect contrast.",
  ux: "Check the menu and enquiry link using touch and keyboard. Record any targets that are difficult to reach or identify.",
  seo: "Compare the homepage title with a project page title. Check that the labels distinguish the two pages in search results.",
};

const ease = value => value * value * (3 - 2 * value);
const mix = (from, to, amount) => from + (to - from) * amount;

const scoreSummaries = [
  "Six weighted checks establish where the experience is working and where to look closer.",
  "Start with conversion and messaging. Visitors can see the enquiry link but need more context.",
  "Design and navigation score well. The layout makes it easy to find examples of the studio’s work.",
  "Search fundamentals are sound. Mobile load speed is the clearest issue to investigate.",
];

const cueLabels = [
  { overview: "Report scope" },
  ["Weighted scores", "Enquiry and messaging", "Design and navigation", "Search and speed"],
  { intro: "Available checks", conversion: "Enquiry evidence", copy: "Messaging evidence", design: "Design evidence", ux: "Navigation evidence", seo: "Search evidence" },
  {},
  { current: "Current homepage", proposal: "Suggested copy", test: "Validation plan" },
  { overview: "Lab results", mobile: "Mobile load time", backlinks: "Backlink notes" },
  ["Investigate mobile loading", "Clarify the homepage", "Test the enquiry flow"],
];

export function mountAuditTour(tour) {
  const stage = tour.querySelector(".tour-stage");
  const report = tour.querySelector(".tour-report");
  const heroPreview = document.querySelector(".audit-hero-report");
  const previewLink = document.querySelector('.audit-hero-links a[href="#audit-preview"]');
  const screen = heroPreview.parentElement;
  const heroDock = screen.parentElement;
  const reportDock = report.parentElement;
  const skip = tour.querySelector(".tour-opening-controls a");
  const currentAction = tour.querySelector("[data-tour-action]");
  const pages = [...tour.querySelectorAll(".tour-page")];
  const links = [...tour.querySelectorAll(".tour-tabs a")];
  const label = tour.querySelector("[data-tour-current]");
  const browser = tour.querySelector(".browser-site");
  const focusBox = browser.querySelector(".focus-box");
  const device = tour.querySelector(".tour-device-display");
  const evidence = tour.querySelector("[data-scoring-detail]");
  const evidenceNote = tour.querySelector("[data-evidence-note]");
  const backlinkDetail = tour.querySelector("[data-backlink-detail]");
  const scoreRows = [...tour.querySelectorAll(".tour-bars > div")];
  const scoreSummary = tour.querySelector("[data-score-summary]");
  const dial = tour.querySelector(".tour-dial strong");
  const dialValue = tour.querySelector(".tour-dial-value");
  const message = tour.querySelector("[data-copy-detail]");
  const messageValidation = tour.querySelector("[data-copy-validation]");
  const speedDetail = tour.querySelector("[data-speed-detail]");
  const speedRow = tour.querySelector(".tour-table tbody tr:last-child");
  const markerNumber = tour.querySelector("[data-marker-number]");
  const priorities = [...tour.querySelectorAll(".tour-priorities details")];
  const pin = matchMedia("(min-width: 930px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)");
  let selectedLens = "design";
  let activeBeat = -1;
  let activeChapter = -1;
  let frame = 0;
  let opening = false;
  const travelToReport = () => stage.offsetHeight * .74;
  const openingTravel = () => stage.offsetHeight;
  const leadIn = () => stage.offsetHeight * .76;

  function placeScreen(destination) {
    if (screen.parentElement === destination) return;
    screen.classList.toggle("is-travelling", destination === document.body);
    screen.classList.toggle("is-docked", destination === reportDock);
    tour.classList.toggle("is-screen-docked", destination === reportDock);
    if (destination !== document.body) {
      screen.style.removeProperty("width");
      screen.style.removeProperty("height");
      screen.style.removeProperty("transform");
    }
    destination.append(screen);
  }

  function paintScreen(distance, entrance) {
    const lead = leadIn();
    const arrival = travelToReport();
    if (distance <= -lead) {
      placeScreen(heroDock);
      heroPreview.hidden = false;
      heroPreview.inert = false;
      heroPreview.style.removeProperty("clip-path");
      return;
    }
    heroPreview.inert = true;
    if (distance >= arrival) {
      placeScreen(reportDock);
      const reveal = ease(clamp((distance - arrival) / (entrance - arrival)));
      heroPreview.hidden = reveal === 1;
      heroPreview.style.clipPath = `inset(${100 * reveal}% 0 0)`;
      return;
    }

    const source = heroDock.getBoundingClientRect();
    const target = report.getBoundingClientRect();
    const targetTop = target.top - stage.getBoundingClientRect().top;
    const progress = clamp((distance + lead) / (arrival + lead));
    const move = ease(progress);
    const scale = ease(clamp((progress - .15) / .85));
    const arc = Math.sin(progress * Math.PI);
    const x = mix(source.left, target.left, move) - 36 * arc;
    const y = mix(source.top + distance + lead, targetTop, move)
      + stage.offsetHeight * (.09 * arc - .042 * Math.sin(progress * 2 * Math.PI));

    placeScreen(document.body);
    heroPreview.hidden = false;
    heroPreview.style.removeProperty("clip-path");
    screen.style.width = `${mix(source.width, target.width, scale)}px`;
    screen.style.height = `${mix(source.height, target.height, scale)}px`;
    screen.style.transform = `translate3d(${x}px, ${y}px, 0) perspective(1200px) rotateY(${-12 * arc}deg) rotateZ(${-4 * arc}deg)`;
  }

  function positionAnnotation() {
    const target = browser.querySelector(`[data-annotation="${selectedLens}"]`);
    let left = 0;
    let top = 0;
    for (let node = target; node && node !== browser; node = node.offsetParent) {
      left += node.offsetLeft;
      top += node.offsetTop;
    }
    const pad = 7;
    const x = Math.max(0, left - pad);
    const y = Math.max(0, top - pad);
    focusBox.toggleAttribute("data-marker-inline", y < 19);
    focusBox.style.setProperty("--annotation-left", `${x}px`);
    focusBox.style.setProperty("--annotation-top", `${y}px`);
    focusBox.style.setProperty("--annotation-width", `${Math.min(browser.clientWidth - x, left + target.offsetWidth + pad - x)}px`);
    focusBox.style.setProperty("--annotation-height", `${Math.min(browser.clientHeight - y, top + target.offsetHeight + pad - y)}px`);
    focusBox.style.setProperty("--annotation-visibility", "visible");
  }

  function bindButtons(key, select) {
    const buttons = [...tour.querySelectorAll(`[data-${key}]`)];
    const set = (value) => {
      for (const button of buttons) button.setAttribute("aria-pressed", String(button.dataset[key] === value));
      select(value);
    };
    for (const button of buttons) button.addEventListener("click", () => {
      set(button.dataset[key]);
    });
    set(buttons.find(button => button.getAttribute("aria-pressed") === "true").dataset[key]);
    return set;
  }

  const selectEvidence = bindButtons("choice", (value) => {
    evidenceNote.textContent = notes[value];
    for (const item of tour.querySelectorAll("[data-example]")) {
      item.hidden = item.dataset.example !== value;
      item.classList.toggle("is-current-finding", !item.hidden);
    }
  });
  const selectLens = bindButtons("lens", (value) => {
    selectedLens = value;
    markerNumber.textContent = String(["design", "ux", "conversion"].indexOf(value) + 1).padStart(2, "0");
    for (const note of tour.querySelectorAll("[data-annotation-note]")) {
      note.hidden = note.dataset.annotationNote !== value;
      note.classList.toggle("is-current-finding", !note.hidden);
    }
    positionAnnotation();
  });
  const selectDevice = bindButtons("device", (value) => {
    device.dataset.device = value;
    positionAnnotation();
  });

  function selectChapter(index) {
    if (activeChapter === index) return;
    activeChapter = index;
    label.textContent = links[index].textContent;
    for (const [i, link] of links.entries()) {
      if (i === index) link.setAttribute("aria-current", "step");
      else link.removeAttribute("aria-current");
    }
  }

  function paint() {
    frame = 0;
    if (!pin.matches) {
      const readingLine = Math.min(innerHeight * .42, 260);
      const index = pages.reduce((current, page, i) => page.getBoundingClientRect().top <= readingLine ? i : current, 0);
      selectChapter(index);
      return;
    }

    const distance = -tour.getBoundingClientRect().top;
    const entrance = openingTravel();
    const inFlight = distance < entrance;
    if (opening !== inFlight) {
      opening = inFlight;
      tour.classList.toggle("is-opening", inFlight);
      if (inFlight && report.contains(document.activeElement)) skip.focus({ preventScroll: true });
      report.inert = inFlight;
    }
    paintScreen(distance, entrance);
    const position = clamp((distance - entrance) / (tour.offsetHeight - stage.offsetHeight - entrance));
    const beat = Math.min(timeline.length - 1, Math.floor(position * timeline.length));
    const scoreProgress = clamp((position * timeline.length - 1) / .86);
    if (inFlight || activeChapter === 1 || timeline[beat].chapter === 1) {
      const score = Math.round(68 * scoreProgress);
      dial.textContent = score;
      dialValue.style.strokeDasharray = `${score} 100`;
    }
    stage.style.setProperty("--tour-progress", position);
    if (beat === activeBeat) return;
    activeBeat = beat;
    const { chapter, cue } = timeline[beat];
    currentAction.textContent = cueLabels[chapter][cue] ?? ({
      design: "Headline annotation",
      ux: "Navigation annotation",
      conversion: "Enquiry annotation",
    })[cue.split(":")[1]];
    selectChapter(chapter);
    for (const [index, page] of pages.entries()) {
      page.classList.toggle("is-in-frame", index === chapter);
      page.inert = index !== chapter;
    }

    switch (chapter) {
      case 1:
        scoreSummary.textContent = scoreSummaries[cue];
        scoreRows.forEach((row, index) => {
          const selected = Math.floor(index / 2) + 1 === cue;
          row.classList.toggle("is-highlighted", selected);
          row.classList.toggle("is-measuring", cue === 0 || selected);
        });
        break;
      case 2:
        selectEvidence(cue === "intro" ? "conversion" : cue);
        evidence.open = cue !== "intro";
        break;
      case 3: {
        const [view, lens] = cue.split(":");
        selectDevice(view);
        selectLens(lens);
        break;
      }
      case 4:
        message.open = cue !== "current";
        messageValidation.open = cue === "test";
        break;
      case 5:
        speedRow.classList.toggle("is-highlighted", cue === "mobile");
        speedDetail.open = cue === "mobile";
        backlinkDetail.open = cue === "backlinks";
        break;
      case 6:
        priorities.forEach((detail, i) => { detail.open = i === cue; });
        break;
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function jump(index) {
    const entrance = openingTravel();
    const travel = tour.offsetHeight - stage.offsetHeight - entrance;
    const beat = timeline.findIndex(entry => entry.chapter === index);
    window.scrollTo({ top: scrollY + tour.getBoundingClientRect().top + entrance + travel * (beat + .18) / timeline.length, behavior: "instant" });
    schedule();
  }

  function applyMode() {
    activeBeat = -1;
    tour.classList.toggle("is-pinned", pin.matches);
    document.body.classList.toggle("has-screen-transfer", pin.matches);
    if (!pin.matches) {
      placeScreen(heroDock);
      heroPreview.hidden = false;
      heroPreview.inert = false;
      heroPreview.style.removeProperty("clip-path");
      opening = false;
      tour.classList.remove("is-opening");
      report.inert = false;
      dial.textContent = "68";
      dialValue.style.removeProperty("stroke-dasharray");
      for (const page of pages) {
        page.inert = false;
        page.classList.remove("is-in-frame");
      }
    }
    positionAnnotation();
    if (frame) cancelAnimationFrame(frame);
    paint();
  }

  previewLink.addEventListener("click", event => {
    if (!pin.matches || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.pushState(null, "", previewLink.hash);
    window.scrollTo({ top: scrollY + tour.getBoundingClientRect().top, behavior: "smooth" });
  });

  skip.addEventListener("click", event => {
    if (!pin.matches || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.pushState(null, "", skip.hash);
    jump(0);
    if (frame) cancelAnimationFrame(frame);
    paint();
    links[0].focus({ preventScroll: true });
  });

  for (const [index, link] of links.entries()) {
    link.addEventListener("click", (event) => {
      if (!pin.matches || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.pushState(null, "", link.hash);
      jump(index);
    });
  }

  function syncHash() {
    const index = links.findIndex(link => link.hash === location.hash);
    if (pin.matches && index >= 0) jump(index);
  }

  const resize = new ResizeObserver(positionAnnotation);
  resize.observe(browser);
  const reveal = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting || pin.matches || !matchMedia("(prefers-reduced-motion: no-preference)").matches) continue;
      reveal.unobserve(target);
      target.animate(
        [{ transform: "perspective(900px) translateY(12px) rotateX(-7deg)", opacity: .8 },
          { transform: "none", opacity: 1 }],
        { duration: 540, easing: "cubic-bezier(.22, 1, .36, 1)" }
      );
    }
  }, { threshold: .22 });
  pages.forEach(page => reveal.observe(page));
  pin.addEventListener("change", applyMode);
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("hashchange", syncHash);
  window.addEventListener("load", syncHash, { once: true });
  window.addEventListener("resize", schedule, { passive: true });
  tour.style.setProperty("--tour-page-height", "clamp(429px, 55svh, 560px)");
  applyMode();
}
