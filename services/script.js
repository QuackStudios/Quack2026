/* Mount the exported sections in the order declared by the Services page. */
(function () {
  'use strict';

  const { jsx, render, sections } = Varrow;
  const mount = document.getElementById('varrow-page');
  const sectionOrder = mount.dataset.sections.trim().split(/\s+/);

  render(jsx('div', {
    className: 'min-h-screen',
    children: sectionOrder.map(name => jsx(sections[name], {})),
  }), mount);

  const fragment = document.getElementById(location.hash.slice(1));
  if (fragment && mount.contains(fragment)) {
    requestAnimationFrame(() => fragment.scrollIntoView({ behavior: 'instant' }));
  }

  const closing = document.querySelector('.services-closing');
  const footer = document.querySelector('.growth-footer-story');
  function sizeFooterReveal() {
    closing.style.setProperty('--services-footer-height', `${footer.getBoundingClientRect().height}px`);
    closing.setAttribute('data-footer-reveal', '');
  }

  sizeFooterReveal();
  new ResizeObserver(sizeFooterReveal).observe(footer);
}());
