export function mountGrowthFooter({ canAnimate = () => true } = {}) {
  const track = document.querySelector('.growth-footer-track');
  const chapter = track?.querySelector('.growth-footer-cta');
  const content = chapter?.querySelector('.growth-footer-cta-content');
  const footer = document.querySelector('.growth-footer-story');
  if (!content || !footer) return;

  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const desktop = matchMedia('(min-width: 951px)');
  let travel = 0;
  let lead = 0;
  let frame = 0;
  let entrance = [];

  function update() {
    frame = 0;
    if (!motion.matches || !travel) {
      footer.style.removeProperty('--footer-offset');
      return;
    }
    const viewport = document.documentElement.clientHeight;
    const footerTop = track.getBoundingClientRect().bottom + lead - travel;
    const progress = Math.max(0, Math.min(1, (viewport - footerTop) / travel));
    const eased = 1 - (1 - progress) ** 3;
    footer.style.setProperty('--footer-offset', `${(progress - eased) * travel}px`);
  }

  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function measure() {
    const height = chapter.offsetHeight;
    const bottomSpace = height - content.offsetTop - content.offsetHeight;
    const clearance = 32;
    const viewport = document.documentElement.clientHeight;
    const spaceForFooter = footer.offsetHeight - bottomSpace + clearance;
    const targetLead = desktop.matches
      ? spaceForFooter
      : Math.max(content.offsetTop - viewport * .087, spaceForFooter + 36);
    lead = Math.min(Math.max(0, content.offsetTop - 16), Math.max(0, targetLead));
    travel = Math.min(footer.offsetHeight, Math.max(0, lead + bottomSpace - clearance));
    document.body.style.setProperty('--footer-cta-height', `${height}px`);
    document.body.style.setProperty('--footer-lead', `${lead}px`);
    document.body.style.setProperty('--footer-travel', `${travel}px`);
    scheduleUpdate();
  }

  document.body.classList.add('growth-footer-ready');
  const resize = new ResizeObserver(measure);
  [chapter, content, footer].forEach(element => resize.observe(element));
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('pageshow', measure);
  desktop.addEventListener('change', measure);
  motion.addEventListener('change', () => {
    if (!motion.matches) {
      entrance.forEach(animation => animation.cancel());
      entrance = [];
    }
    measure();
  });
  measure();

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    if (!motion.matches || !canAnimate() || content.getBoundingClientRect().top <= 0) return;
    entrance = Array.from(content.children, (element, index) => element.animate(
      [{ opacity: .35, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }],
      { duration: 620, delay: index * 90, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards' }
    ));
  }, { rootMargin: '0px 0px -32px', threshold: .12 });
  observer.observe(content);
}

if (!document.body.classList.contains('audit-page')) mountGrowthFooter();
