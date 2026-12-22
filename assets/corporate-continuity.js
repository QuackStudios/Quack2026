import { loadScrollLibraries } from "./scroll-libraries.js";

const story = document.querySelector(".continuity-story");
const viewport = story.querySelector(".continuity-viewport");
const frame = story.querySelector(".continuity-photo");
const photos = [...frame.querySelectorAll("img")];
const [, evening] = photos;
const light = frame.querySelector(".continuity-light");
const exit = frame.querySelector(".continuity-exit");
const notifications = [...story.querySelectorAll(".continuity-notification")];
const exampleLabel = story.querySelector(".continuity-example");
const resolution = story.querySelector(".continuity-resolution");
const cta = story.querySelector(".continuity-cta");
const ctaLabel = cta.querySelector("span");
const motionQuery = "(prefers-reduced-motion: no-preference)";
const desktopQuery = "(min-width: 1000px) and (min-height: 620px) and (hover: hover) and (pointer: fine)";
const atDesktop = matchMedia(desktopQuery);
const allowsMotion = matchMedia(motionQuery);
let loadingPhotos;
let starting;
let initialHash = location.hash;

function loadPhotos() {
  loadingPhotos ??= Promise.allSettled(photos.map((photo) => {
    photo.loading = "eager";
    return photo.decode();
  })).then((results) => {
    if (results[1].status === "fulfilled") story.classList.add("images-ready");
  });
  return loadingPhotos;
}

function updateCTA(progress, pinned) {
  const label = !pinned || progress < .28 ? "See automations in action" :
    progress < .84 ? "See the booking" : "Explore the next step";
  const target = !pinned ? "#automation-events" : progress < .28 ? "#automation-preview" :
    progress < .84 ? "#automation-booking" : "#contact";
  if (cta.getAttribute("href") !== target) {
    cta.setAttribute("href", target);
    ctaLabel.textContent = label;
  }
}

function buildTimeline({ gsap, ScrollTrigger }) {
  gsap.matchMedia().add({ desktop: desktopQuery, motion: motionQuery }, (context) => {
    if (!context.conditions.motion) return;
    const pinned = context.conditions.desktop;
    story.classList.toggle("is-pinned", pinned);
    updateCTA(0, pinned);

    // One playhead controls the shared frame, both photo layers, and every notice.
    const sequence = gsap.timeline({
      scrollTrigger: {
        id: "continuity",
        trigger: viewport,
        start: pinned ? "top top" : "top 74%",
        end: pinned ? () => "+=" + Math.round(viewport.clientHeight * 2.20) : "bottom 78%",
        pin: pinned ? viewport : false,
        pinSpacing: true,
        scrub: true,
        invalidateOnRefresh: true,
        refreshPriority: -1,
      },
    });

    sequence
      .set(evening, { opacity: 0 }, 0)
      .set(notifications, { autoAlpha: 0, y: 20, "--notice-accent": 0 }, 0)
      .set(resolution, { autoAlpha: 0 }, 0)
      .fromTo(exampleLabel, { autoAlpha: 0 }, { autoAlpha: 1, duration: .07 }, pinned ? .18 : .12)
      .to({}, { duration: .08 }, .92);

    if (pinned) {
      sequence
        .fromTo(frame,
          {
            scale: .64,
            x: () => -Math.round(viewport.clientWidth * .044),
            y: () => -Math.round(viewport.clientHeight * .035),
            borderRadius: 26,
          },
          { scale: 1, x: 0, y: 0, borderRadius: 0, duration: .18, ease: "power2.inOut" }, 0)
        .fromTo(light, { opacity: .83 }, { opacity: 1, duration: .18, ease: "power1.inOut" }, 0)
        .to(evening, { opacity: 1, duration: .65, ease: "none" }, .25)
        .to(resolution, { autoAlpha: 1, duration: .05, ease: "power1.out" }, .90)
        .to(exit, { opacity: 1, duration: .07, ease: "power1.inOut" }, .93);
    } else {
      sequence
        .to(evening, { opacity: 1, duration: .45, ease: "none" }, .08)
        .to(resolution, { autoAlpha: 1, duration: .09, ease: "power1.out" }, .85);
    }

    const cues = pinned ? [.25, .38, .50, .63, .76] : [.22, .34, .45, .56, .67];
    notifications.forEach((notice, index) => {
      const cue = cues[index];
      sequence.to(notice, {
        autoAlpha: 1, y: 0, "--notice-accent": 1, duration: .105, ease: "power2.out",
      }, cue);
      if (index) {
        sequence.to(notifications[index - 1], {
          opacity: .9, "--notice-accent": 0, duration: .08, ease: "power1.out",
        }, cue + .02);
      }
    });

    let previous = -1;
    sequence.eventCallback("onUpdate", () => {
      const progress = sequence.progress();
      const active = cues.findLastIndex((cue) => progress >= cue + .06);
      if (active !== previous) {
        if (previous >= 0) notifications[previous].removeAttribute("aria-current");
        if (active >= 0) notifications[active].setAttribute("aria-current", "step");
        previous = active;
      }
      if (pinned) updateCTA(progress, true);
    });
    ScrollTrigger.refresh();
    if (initialHash) {
      const anchor = document.getElementById(initialHash.slice(1));
      // The desktop spacers change anchor positions after the browser's first jump.
      if (pinned && location.hash === initialHash && anchor &&
          (story.contains(anchor) || story.compareDocumentPosition(anchor) & Node.DOCUMENT_POSITION_FOLLOWING)) {
        sequence.scrollTrigger.scroll(scrollY + anchor.getBoundingClientRect().top);
        ScrollTrigger.update();
      }
      initialHash = "";
    }

    return () => {
      story.classList.remove("is-pinned");
      notifications.forEach((notice) => notice.removeAttribute("aria-current"));
      updateCTA(0, false);
    };
  });
}

function startTimeline() {
  if (!starting) starting = loadScrollLibraries().then(buildTimeline).catch((error) => {
    console.warn("The office story is available without motion.", error);
  });
}

function startWhenDesktopIsReady() {
  if (window.ScrollTrigger?.getById("hero")) startTimeline();
  else window.addEventListener("quack:scroll-ready", startTimeline, { once: true });
}

const observer = new IntersectionObserver((entries) => {
  if (!entries.some((entry) => entry.isIntersecting)) return;
  observer.disconnect();
  loadPhotos();
  if (!atDesktop.matches && allowsMotion.matches) startTimeline();
}, { rootMargin: "1000px 0px" });
observer.observe(story);

if (atDesktop.matches && allowsMotion.matches) startWhenDesktopIsReady();
if (["#visibility", "#continuity", "#automation-events", "#automation-preview", "#automation-booking"].includes(location.hash)) loadPhotos();
allowsMotion.addEventListener("change", () => {
  if (!allowsMotion.matches || starting) return;
  if (atDesktop.matches) startWhenDesktopIsReady();
  else if (loadingPhotos) startTimeline();
});
