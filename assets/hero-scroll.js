import { loadScrollLibraries } from "./scroll-libraries.js";
import { mountPortalTransition, portalTiming } from "./portal-transition.js";
import { desktopScrollQuery, mountSmoothScroll } from "./smooth-scroll.mjs";

const pinQuery = desktopScrollQuery;
const desktop = matchMedia(pinQuery);
const story = document.querySelector(".hero-scroll-story");
const smoothLinks = story.hasAttribute("data-smooth-links");
const scrollDistance = 1.25; // Additional scroll travel, in hero viewport heights.
let loadingAnimation;

const portal = story.querySelector(".portal-showcase");
const portalDemo = portal?.querySelector(".portal-demo");
const explorePortal = portal?.querySelector(".portal-explore");
let openPinnedPortal;

function setPortalInteractive(interactive) {
  if (!portalDemo || portalDemo.inert === !interactive) return;
  if (!interactive) {
    if (portal.contains(document.activeElement)) explorePortal.focus({ preventScroll: true });
    portalDemo.dispatchEvent(new Event("portal:deactivate"));
  }
  portalDemo.inert = !interactive;
  portal.classList.toggle("is-interactive", interactive);
  explorePortal.setAttribute("aria-expanded", String(interactive));
  explorePortal.textContent = interactive && !openPinnedPortal ? "Exit demo" : "Explore the client portal";
}

function focusPortal() {
  const app = portalDemo.shadowRoot;
  const menu = app?.querySelector(".mobile-nav");
  const control = menu?.offsetWidth ? menu : app?.querySelector(".nav button.active");
  control?.focus({ preventScroll: true });
}

explorePortal?.addEventListener("click", () => {
  if (openPinnedPortal) {
    openPinnedPortal();
    focusPortal();
    return;
  }
  setPortalInteractive(portalDemo.inert);
  if (!portalDemo.inert) focusPortal();
});

portal?.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !openPinnedPortal && !portalDemo.inert) {
    setPortalInteractive(false);
  }
});

function portalCanScroll({ event, deltaX, deltaY }) {
  if (portalDemo.inert || portal.hasAttribute("data-expanding")) return false;
  const horizontal = Math.abs(deltaX) > Math.abs(deltaY);
  const delta = horizontal ? deltaX : deltaY;
  return event.composedPath().some((node) => {
    if (!(node instanceof HTMLElement) || !node.hasAttribute("data-portal-scroll")) return false;
    const offset = horizontal ? node.scrollLeft : node.scrollTop;
    const range = horizontal ? node.scrollWidth - node.clientWidth : node.scrollHeight - node.clientHeight;
    return delta < 0 ? offset > 1 : delta > 0 && offset < range - 1;
  });
}

async function loadAnimation() {
  const initialHash = location.hash;
  const { gsap, ScrollTrigger } = await loadScrollLibraries();

  const viewport = story.querySelector(".hero-viewport");
  const intro = story.querySelector(".hero-intro");
  const slot = story.querySelector(".hero-slot");
  const showcase = story.querySelector(".hero-showcase");

  gsap.matchMedia().add(pinQuery, () => {
    story.classList.add("is-pinned");
    let scrolling;

    const startScale = (showcaseWidth = showcase.offsetWidth) => {
      const approvedWidth = viewport.classList.contains("a-hero")
        ? Math.min(viewport.clientWidth, 1536) - 64
        : Math.min(viewport.clientWidth, 1490) - 96;
      return Math.min(0.91, approvedWidth / showcaseWidth);
    };

    const transition = story.hasAttribute("data-portal-sequence") ? mountPortalTransition({
      viewport,
      slot,
      primary: showcase,
      backdrop: viewport.querySelector(".portal-carousel-backdrop"),
      companions: [...slot.querySelectorAll("[data-portal-card]:not([data-portal-first])")],
      startScale,
    }) : undefined;
    const travel = transition ? portalTiming.end : scrollDistance;
    const expansionEnd = transition ? portalTiming.expanded / travel : 0.84;
    const orbitStart = portalTiming.join / travel;

    if (transition) {
      story.setAttribute("data-portal-active", "");
      transition.measure();
    }

    function updatePortalFrame({ progress }) {
      if (!transition) return;
      transition.paint(progress);
      portal.toggleAttribute("data-expanding", progress < expansionEnd);
      const inOrbit = progress > orbitStart;
      if (intro.inert !== inOrbit) intro.inert = inOrbit;
      if (portal.inert !== inOrbit) portal.inert = inOrbit;
      setPortalInteractive(!inOrbit);
    }

    const timeline = gsap.timeline({
      scrollTrigger: {
        id: "hero",
        trigger: story,
        pin: viewport,
        pinSpacing: true,
        start: "top top",
        end: () => "+=" + Math.round(viewport.clientHeight * travel),
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: updatePortalFrame,
        onRefresh: (trigger) => {
          transition?.measure();
          updatePortalFrame(trigger);
        },
      },
    });

    if (transition) {
      // The portal renderer takes its progress from this same pin and scrub.
      timeline.to({}, { duration: travel }, 0);
    } else {
      timeline.fromTo(showcase, { y: 0, scale: () => startScale() }, {
        y: () => showcase.offsetLeft - slot.offsetTop,
        scale: 1,
        duration: expansionEnd,
        ease: "sine.out",
      }, 0)
        .to({}, { duration: 0.16 }, expansionEnd);
    }
    const introTime = transition ? scrollDistance : 1;
    timeline.to(intro, {
      y: -32,
      opacity: 0,
      duration: 0.30 * introTime,
      ease: "sine.out",
    }, 0.02 * introTime);

    if (portal) {
      openPinnedPortal = () => {
        const trigger = timeline.scrollTrigger;
        if (trigger.progress < expansionEnd) {
          const position = Math.ceil(trigger.start + (trigger.end - trigger.start) * expansionEnd);
          const lenis = scrolling?.controller;
          if (lenis) lenis.scrollTo(position, { immediate: true });
          else window.scrollTo({ top: position, behavior: "instant" });
          ScrollTrigger.update();
        }
      };
      updatePortalFrame(timeline.scrollTrigger);
    }

    function revealClippedPortalControl({ detail: control }) {
      if (!portal.hasAttribute("data-expanding")) return;
      const { top, bottom } = control.getBoundingClientRect();
      if (top < 0 || bottom > viewport.clientHeight) openPinnedPortal();
    }
    portalDemo?.addEventListener("portal:keyboard-focus", revealClippedPortalControl);

    function revealFocusedControl() {
      if (timeline.scrollTrigger.progress <= 0.05) return;
      const lenis = scrolling?.controller;
      if (lenis) {
        lenis.scrollTo(0, { immediate: true });
      } else {
        window.scrollTo({ top: 0, behavior: "instant" });
        ScrollTrigger.update();
      }
    }
    intro.addEventListener("focusin", revealFocusedControl);

    function scrollToAnchor(event) {
      const lenis = scrolling.controller;
      if (!lenis) return;
      const link = event.target.closest('a[href^="#"]');
      if (!link || link.target || event.defaultPrevented || event.button !== 0 ||
          event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

      const hash = link.getAttribute("href");
      const target = hash === "#" ? viewport : document.getElementById(hash.slice(1));
      if (!target) return;

      event.preventDefault();
      if (location.hash !== hash) history.pushState(null, "", hash);
      lenis.scrollTo(hash === "#" ? 0 : target, {
        onComplete: () => {
          if (hash === "#") return;
          if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
          target.focus({ preventScroll: true });
        },
      });
    }

    function restoreHistoryScroll() {
      scrolling.controller?.reset();
    }

    // Measure geometry before starting optional wheel smoothing.
    ScrollTrigger.refresh();
    scrolling = mountSmoothScroll(gsap, ScrollTrigger, {
      corporate: smoothLinks,
      virtualScroll: portal ? gesture => !portalCanScroll(gesture) : undefined,
    });
    if (smoothLinks) {
      document.addEventListener("click", scrollToAnchor);
      window.addEventListener("popstate", restoreHistoryScroll);
    }

    return () => {
      portalDemo?.removeEventListener("portal:keyboard-focus", revealClippedPortalControl);
      portal?.removeAttribute("data-expanding");
      story.removeAttribute("data-portal-active");
      transition?.destroy();
      if (transition) intro.inert = false;
      if (portal) portal.inert = false;
      openPinnedPortal = undefined;
      setPortalInteractive(false);
      intro.removeEventListener("focusin", revealFocusedControl);
      if (smoothLinks) {
        document.removeEventListener("click", scrollToAnchor);
        window.removeEventListener("popstate", restoreHistoryScroll);
      }
      scrolling.destroy();
      story.classList.remove("is-pinned");
    };
  });
  window.dispatchEvent(new Event("quack:scroll-ready"));

  // The added pin spacing moves the browser's initial fragment destination.
  if (desktop.matches && initialHash && initialHash === location.hash &&
      performance.getEntriesByType("navigation")[0]?.type === "navigate") {
    const target = document.getElementById(initialHash.slice(1));
    if (target && story.nextElementSibling?.contains(target)) {
      target.scrollIntoView({ behavior: "instant" });
      ScrollTrigger.update();
    }
  }
}

function enhanceDesktop() {
  if (desktop.matches && !loadingAnimation) {
    loadingAnimation = loadAnimation().catch((error) => {
      story.classList.remove("is-pinned");
      console.error("Hero animation could not initialize.", error);
    });
  }
}

desktop.addEventListener("change", enhanceDesktop);
enhanceDesktop();
