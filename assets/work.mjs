const exhibition = document.querySelector('.work-exhibition');
const projects = [...exhibition.querySelectorAll('.work-project')];
const links = [...document.querySelectorAll('.work-index a')];
const stage = exhibition.querySelector('.work-main-stage');
const desktop = matchMedia('(min-width: 961px) and (prefers-reduced-motion: no-preference)');
let observer;
let active;

function show(project) {
  if (project === active) return;
  active = project;
  const figure = project.querySelector('figure').cloneNode(true);
  figure.querySelector('img').loading = 'eager';
  stage.querySelector('.project-visual').replaceWith(figure);
  for (const link of links) {
    if (link.hash === '#' + project.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

function configure() {
  observer?.disconnect();
  active = undefined;
  exhibition.classList.toggle('work-enhanced', desktop.matches);
  if (!desktop.matches) {
    links.forEach(link => link.removeAttribute('aria-current'));
    return;
  }
  show(projects.find(project => '#' + project.id === location.hash) ?? projects[0]);
  observer = new IntersectionObserver(entries => {
    const current = entries.find(entry => entry.isIntersecting);
    if (current) show(current.target);
  }, { rootMargin: '-40% 0px -41% 0px' });
  projects.forEach(project => observer.observe(project));
}

if ('IntersectionObserver' in window) {
  configure();
  desktop.addEventListener('change', configure);
}
