import { loadScrollLibraries } from './scroll-libraries.js';
import { desktopScrollQuery, mountSmoothScroll } from './smooth-scroll.mjs';

const hero = document.querySelector('.about-hero');
const philosophy = document.querySelector('.about-philosophy');
const people = document.querySelector('.about-people');
const story = document.querySelector('.about-story');
const storyTrack = story.parentElement;
const desktop = matchMedia(`${desktopScrollQuery} and (min-width: 1051px) and (min-height: 690px)`);
let pendingApproachLink = desktop.matches && location.hash === '#approach';
let motion;
let pageListeners;

function splitManifesto() {
  const heading = philosophy.querySelector('.about-manifesto');
  const lines = [...heading.querySelectorAll('.about-manifesto-line')];
  const originals = lines.map(line => [...line.childNodes]);
  heading.setAttribute('aria-label', lines.map(line => line.textContent.trim()).join(' '));

  const lettersByLine = lines.map(line => {
    const fragment = document.createDocumentFragment();
    const letters = [];
    for (const character of line.textContent) {
      if (/\s/.test(character)) {
        fragment.append(character);
        continue;
      }
      const letter = document.createElement('span');
      letter.textContent = character;
      fragment.append(letter);
      letters.push(letter);
    }
    line.replaceChildren(fragment);
    line.setAttribute('aria-hidden', 'true');
    return letters;
  });

  return {
    lettersByLine,
    restore() {
      lines.forEach((line, index) => {
        line.replaceChildren(...originals[index]);
        line.removeAttribute('aria-hidden');
      });
      heading.removeAttribute('aria-label');
    },
  };
}

function mountMotion(gsap, ScrollTrigger) {
  const scroll = mountSmoothScroll(gsap, ScrollTrigger, { corporate: true });
  const context = gsap.context(() => {
    gsap.to(hero.querySelector('.about-hero-title'), {
      y: -34,
      ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
    });

    const { lettersByLine, restore } = splitManifesto();
    const letters = lettersByLine.flat();
    gsap.set(letters, { opacity: .18 });

    const manifesto = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        id: 'about-philosophy',
        trigger: philosophy.parentElement,
        pin: philosophy,
        start: 'top top',
        end: () => '+=' + Math.round(innerHeight * 1.38),
        scrub: true,
        invalidateOnRefresh: true,
      },
    });
    manifesto
      .to({}, { duration: 1 }, 0)
      .from(philosophy.querySelector('.about-philosophy-light'), { opacity: .12, duration: .63 }, .06);

    const firstLetter = .055;
    const lastLetter = .82;
    const letterFade = .006;
    // Leave one extra scroll beat between lines.
    const letterStep = (lastLetter - firstLetter) / (letters.length - 1 + lettersByLine.length - 1);
    let beat = 0;
    for (const line of lettersByLine) {
      for (const letter of line) {
        manifesto.to(letter, { opacity: 1, duration: letterFade }, firstLetter + beat * letterStep);
        beat += 1;
      }
      beat += 1;
    }
    manifesto.from(philosophy.querySelectorAll('.about-principles li'), {
      opacity: 0, y: 24, duration: .09, stagger: .025, ease: 'power2.out',
    }, .86);

    const founderReveal = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: people, start: 'top 86%', end: 'center 49%', scrub: true },
    });
    founderReveal
      .fromTo(people.querySelectorAll('.about-portrait-field'),
        { opacity: .76 }, { opacity: 1, duration: 1 }, 0)
      .from(people.querySelectorAll('.about-profile-heading, .about-profile-role'),
        { y: 12, opacity: .68, duration: .54 }, .46);

    return restore;
  });
  motion = { scroll, context };
  ScrollTrigger.refresh();
}

function stopMotion() {
  if (!motion) return;
  motion.context.revert();
  motion.scroll.destroy();
  motion = undefined;
}

function syncMotion() {
  if (!desktop.matches) {
    stopMotion();
    return;
  }
  const listeners = pageListeners;
  loadScrollLibraries().then(({ gsap, ScrollTrigger }) => {
    if (listeners.signal.aborted || !desktop.matches || motion) return;
    mountMotion(gsap, ScrollTrigger);
    document.fonts.ready.then(() => {
      if (listeners.signal.aborted || !motion) return;
      ScrollTrigger.refresh();
      if (pendingApproachLink && location.hash === '#approach') {
        // The browser resolves the fragment before ScrollTrigger adds the manifesto's pin spacing.
        storyTrack.scrollIntoView({ behavior: 'instant' });
      }
      pendingApproachLink = false;
    });
  }).catch(error => console.warn('About scroll effects are unavailable.', error));
}

function mountStoryReveal(signal) {
  const preference = matchMedia('(prefers-reduced-motion: no-preference)');
  const pin = matchMedia('screen and (min-width: 781px) and (min-height: 580px) and (prefers-reduced-motion: no-preference)');
  const heading = story.querySelector('.about-story-heading');
  const title = heading.querySelector('h2');
  const copy = story.querySelector('.about-story-copy');
  const copyWindow = copy.parentElement;
  const footerLead = storyTrack.nextElementSibling;
  let travel = 0;
  let from = 0;
  const items = Array.from(story.querySelectorAll('[data-story-reveal]'), element => ({
    element, offset: 0, progress: undefined,
  }));
  let frame = 0;

  function update() {
    frame = 0;
    if (!preference.matches) return;
    if (travel) {
      const advance = Math.max(0, Math.min(travel, -storyTrack.getBoundingClientRect().top));
      copy.style.setProperty('--story-copy-offset', `${from - advance}px`);
    }
    const start = innerHeight * (travel ? .94 : .74);
    const distance = innerHeight * (travel ? .20 : .31);
    const positions = items.map(({ element, offset }) => element.getBoundingClientRect().top - offset);
    positions.forEach((top, index) => {
      const item = items[index];
      const progress = Math.max(0, Math.min(1, (start - top) / distance));
      if (progress === item.progress) return;
      item.progress = progress;
      const eased = progress * progress * (3 - 2 * progress);
      item.offset = (1 - eased) * 36;
      item.element.style.setProperty('--story-opacity', eased);
      item.element.style.setProperty('--story-offset', `${item.offset}px`);
    });
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function syncPreference() {
    for (const item of items) {
      item.element.style.removeProperty('--story-opacity');
      item.element.style.removeProperty('--story-offset');
      item.offset = 0;
      item.progress = undefined;
    }
    schedule();
  }

  function measure() {
    storyTrack.classList.toggle('is-pinned', pin.matches);
    travel = 0;
    if (pin.matches) {
      const height = story.clientHeight;
      const copyHeight = copy.offsetHeight;
      const titleTop = title.getBoundingClientRect().top - items[0].offset;
      const end = titleTop - copyWindow.getBoundingClientRect().top - copyHeight + copy.lastElementChild.offsetHeight;
      from = Math.max(height * .35, end + height * .4);
      travel = from - end;
      storyTrack.style.setProperty('--story-travel', `${travel}px`);
      const extraGap = copyWindow.clientHeight - copyHeight - end;
      footerLead.style.setProperty('--story-gap-adjustment', `${extraGap}px`);
    } else {
      storyTrack.style.removeProperty('--story-travel');
      copy.style.removeProperty('--story-copy-offset');
      footerLead.style.removeProperty('--story-gap-adjustment');
    }
    schedule();
  }

  const resize = new ResizeObserver(measure);
  resize.observe(copy);
  resize.observe(story);
  pin.addEventListener('change', measure, { signal });
  window.addEventListener('scroll', schedule, { passive: true, signal });
  window.addEventListener('resize', measure, { passive: true, signal });
  preference.addEventListener('change', syncPreference, { signal });
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    for (const { element } of items) {
      element.style.removeProperty('--story-opacity');
      element.style.removeProperty('--story-offset');
    }
  }, { once: true });
  measure();
}

function mountPage() {
  pageListeners = new AbortController();
  const { signal } = pageListeners;
  mountStoryReveal(signal);
  desktop.addEventListener('change', syncMotion, { signal });
  syncMotion();
}

mountPage();
window.addEventListener('pagehide', () => {
  pageListeners.abort();
  stopMotion();
});
window.addEventListener('pageshow', event => {
  if (event.persisted) mountPage();
});
