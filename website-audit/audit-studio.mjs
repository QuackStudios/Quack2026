import { mountAuditTour } from './studio-tour.mjs?v=3';
import { mountGrowthFooter } from '../assets/growth-footer.mjs?v=1';

// The request form is shared with the homepage: see /assets/audit-sheet.js
const $ = selector => document.querySelector(selector);
const privacy = $('#privacy');

for (const link of document.querySelectorAll('[data-privacy]')) {
  link.addEventListener('click', event => { event.preventDefault(); privacy.showModal(); });
}
$('#close-privacy').addEventListener('click', () => privacy.close());
function openLinkedPrivacy() {
  if (location.hash !== '#privacy' || privacy.open) return;
  history.replaceState(null, '', location.pathname + location.search);
  privacy.showModal();
}
openLinkedPrivacy();
window.addEventListener('hashchange', openLinkedPrivacy);

const auditMotion = matchMedia('(prefers-reduced-motion: no-preference)');

function animateAudit(elements, { distance = 12, duration = 360, stagger = 0 } = {}) {
  if (!auditMotion.matches) return;
  elements.forEach((element, index) => {
    element.animate(
      [{ opacity: .35, transform: `translateY(${distance}px)` }, { opacity: 1, transform: 'none' }],
      { duration, delay: index * stagger, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards', id: 'audit-reveal' }
    );
  });
}

if (auditMotion.matches) {
  if (!location.hash) animateAudit([...document.querySelector('.hero-copy').children].filter(element => !element.hidden), {
    distance: 18, duration: 630, stagger: 65
  });

  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (target.getBoundingClientRect().top > 0) animateAudit([...target.children], {
        distance: 22, duration: 620, stagger: 90
      });
    }
  }, { rootMargin: '0px 0px -32px', threshold: .12 });
  document.querySelectorAll('[data-reveal]').forEach(section => observer.observe(section));

  auditMotion.addEventListener('change', () => {
    if (auditMotion.matches) return;
    document.getAnimations().filter(animation => animation.id === 'audit-reveal')
      .forEach(animation => animation.cancel());
  });
}

const journey = $('.audit-journey');
const proChapter = $('.audit-pro');
const finalChapter = $('.final-cta');
const supportsToneMix = CSS.supports('color', 'color-mix(in srgb, white, black)');
const clampProgress = value => Math.max(0, Math.min(1, value));
let frame = 0;
let lastTone;

function updateChapterTone() {
  const followsScroll = auditMotion.matches && supportsToneMix;
  journey.classList.toggle('is-scroll-toned', followsScroll);
  if (!followsScroll) return;

  const viewport = document.documentElement.clientHeight;
  const transitionStart = .41;
  const transitionSpan = .16;
  const entry = clampProgress((transitionStart - proChapter.getBoundingClientRect().top / viewport) / transitionSpan);
  const exit = clampProgress((transitionStart - finalChapter.getBoundingClientRect().top / viewport) / transitionSpan);
  const progress = Math.min(entry, 1 - exit);
  const eased = progress * progress * (3 - 2 * progress);
  if (eased === lastTone) return;
  lastTone = eased;

  // Bring secondary text up to full contrast through the middle tones.
  const dark = eased >= .595;
  const detail = dark ? clampProgress((eased - .73) / .27) : clampProgress(1 - eased / .4);
  journey.style.setProperty('--tone-darkness', `${eased * 100}%`);
  journey.style.setProperty('--tone-ink', dark ? '#fff' : '#000');
  journey.style.setProperty('--tone-brand-ink', dark ? '0%' : `${detail * 100}%`);
  journey.style.setProperty('--tone-muted', dark ? '#cfdef6' : '#455c81');
  journey.style.setProperty('--tone-accent', dark ? '#c5d9ff' : '#245ce7');
  journey.style.setProperty('--tone-detail', `${detail * 100}%`);
  journey.style.setProperty('--tone-panel', `${detail * 5}%`);
}

function scheduleScrollUpdate() {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    updateChapterTone();
  });
}

mountAuditTour(document.querySelector('.audit-tour'));
new ResizeObserver(scheduleScrollUpdate).observe(journey);
mountGrowthFooter();
auditMotion.addEventListener('change', scheduleScrollUpdate);
window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
updateChapterTone();
