(() => {
'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const mobile = matchMedia('(max-width: 850px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const phases = $$('.phase');
const panels = $$('.scene-panel');
const nav = $$('[data-jump]');
const pager = $$('[data-page]');
const sceneBody = $('#scene-body');
const progressBar = $('.nav-progress');
const captions = ['Start with the context.', 'Prioritise with purpose.', 'Validate the connected experience.', 'Use evidence to guide what comes next.'];
const reveals = $$('.reveal').map(element => ({ element, offset: 0, amount: -1 }));
let active = 0;
let frame = 0;

function selectStage(index) {
  const focusInPanel = !mobile.matches && index !== active && panels[active].contains(document.activeElement);
  sceneBody.style.setProperty('--panel-travel', index < active ? '-13px' : '13px');
  active = index;
  if (focusInPanel) nav[index].focus({ preventScroll: true });

  panels.forEach((panel, i) => {
    panel.classList.toggle('active', i === index);
    panel.inert = !mobile.matches && i !== index;
    if (mobile.matches) panel.removeAttribute('aria-hidden');
    else panel.setAttribute('aria-hidden', String(i !== index));
  });
  nav.forEach((link, i) => {
    link.classList.toggle('active', i === index);
    if (i === index) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  pager.forEach((button, i) => {
    button.classList.toggle('active', i === index);
    button.setAttribute('aria-pressed', String(i === index));
  });
  $('#scene-caption').textContent = captions[index];
}

function update() {
  frame = 0;
  const height = document.documentElement.clientHeight;
  const marker = height * (mobile.matches ? .38 : .53);
  const bounds = phases.map(phase => phase.getBoundingClientRect());
  const first = bounds[0].top;
  const last = bounds.at(-1).bottom;
  const next = Math.max(0, bounds.findLastIndex(phase => phase.top <= marker));
  const progress = Math.max(0, Math.min(1, (marker - first) / (last - first)));
  const positions = reduced.matches ? [] : reveals.map(({ element, offset }) =>
    element.getBoundingClientRect().top - offset
  );

  if (next !== active) selectStage(next);
  progressBar.style.setProperty('--process-progress', progress);
  positions.forEach((top, index) => {
    const item = reveals[index];
    const focused = item.element.contains(document.activeElement);
    const amount = focused ? 1 : Math.max(0, Math.min(1, (.94 - top / height) / .31));
    if (amount === item.amount) return;
    item.amount = amount;
    const eased = amount * amount * (3 - 2 * amount);
    item.offset = (1 - eased) * 28;
    item.element.style.setProperty('--approach-opacity', .35 + .65 * eased);
    item.element.style.setProperty('--approach-offset', `${item.offset}px`);
  });
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(update);
}

function layout() {
  panels.forEach((panel, i) => {
    const destination = mobile.matches ? phases[i].querySelector('.mobile-scene') : sceneBody;
    destination.append(panel);
  });
  document.body.classList.add('js');
  selectStage(active);
  schedule();
}

function jump(index) {
  const phase = phases[index];
  const hash = '#' + phase.id;
  if (location.hash !== hash) history.pushState(null, '', hash);
  phase.scrollIntoView({ behavior: 'instant', block: 'start' });
  selectStage(index);
  schedule();
}

function stageLinks(links) {
  links.forEach((link, index) => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    jump(index);
  }));
}

stageLinks(nav);
stageLinks($$('.approach-hero-stages a, .map-point'));
pager.forEach((button, index) => button.addEventListener('click', () => jump(index)));
mobile.addEventListener('change', layout);
reduced.addEventListener('change', () => {
  for (const item of reveals) {
    item.element.style.removeProperty('--approach-opacity');
    item.element.style.removeProperty('--approach-offset');
    item.offset = 0;
    item.amount = -1;
  }
  schedule();
});
window.addEventListener('scroll', schedule, { passive: true });
window.addEventListener('resize', schedule, { passive: true });
window.addEventListener('pageshow', schedule);
document.addEventListener('focusin', schedule);
document.addEventListener('focusout', schedule);
layout();

const initialHash = location.hash;
const initialStage = phases.findIndex(phase => '#' + phase.id === initialHash);
if (initialStage >= 0) {
  // On narrow screens moving the panels into the stages changes fragment positions.
  window.addEventListener('pageshow', event => {
    if (event.persisted) return;
    document.fonts.ready.then(() => requestAnimationFrame(() => {
      if (location.hash === initialHash) jump(initialStage);
    }));
  }, { once: true });
}

$$('[data-next]').forEach(button => button.addEventListener('click', () => jump(Number(button.dataset.next))));

function mountDiscovery() {
  const details = $$('.evidence-list details');
  const targets = $$('[data-evidence]');
  for (const row of details) {
    row.addEventListener('toggle', () => {
      const current = details.find(item => item.open)?.id;
      for (const target of targets) {
        target.classList.toggle('is-highlighted', current === 'evidence-' + target.dataset.evidence);
      }
    });
  }
  $$('[data-discovery-jump]').forEach(button => button.addEventListener('click', () => {
    const evidence = document.getElementById('evidence-' + button.dataset.discoveryJump);
    evidence.open = true;
    evidence.querySelector('summary').focus();
  }));
}

function mountRoadmap() {
  const workstreams = [
    { name: 'Enquiry experience', icon: 'pointer', tasks: ['Clear enquiry paths', 'Simplified form', 'Conversion tracking'], measure: 'Qualified enquiries' },
    { name: 'Lead management', icon: 'people', tasks: ['Lead qualification rules', 'CRM ownership', 'Follow-up workflow'], measure: 'Response time' },
    { name: 'Measurement', icon: 'bars', tasks: ['Define key events', 'Connect reporting', 'Verify tracking'], measure: 'Opportunity rate' },
    { name: 'Acquisition review', icon: 'target', tasks: ['Review demand', 'Compare lead quality', 'Prioritise channels'], measure: 'Enquiries by source' },
  ];
  const rows = $$('[data-workstream]');
  const chart = $('#roadmap-chart');
  const checklist = $('#roadmap-deliverables');
  const completed = workstreams.map(({ tasks }) => tasks.map(() => false));
  const controls = $$('[data-roadmap-mode]');
  const zoomButtons = $$('[data-zoom]');
  let current = 0;
  let zoom = 100;

  function updateStatus() {
    const count = completed[current].filter(Boolean).length;
    const length = completed[current].length;
    $('#roadmap-progress').max = length;
    $('#roadmap-progress').value = count;
    $('#roadmap-status').textContent = count === length ? 'Complete' : current === 0 || count > 0 ? 'In progress' : 'Planned';
  }

  function select(index) {
    current = index;
    const workstream = workstreams[index];
    rows.forEach((row, i) => row.setAttribute('aria-pressed', String(i === index)));
    $('#roadmap-name').textContent = workstream.name;
    $('#roadmap-icon').setAttribute('href', '#ui-' + workstream.icon);
    $('#roadmap-measure').textContent = workstream.measure;
    checklist.replaceChildren(...workstream.tasks.map((task, i) => {
      const label = document.createElement('label');
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = completed[index][i];
      box.addEventListener('change', () => {
        completed[index][i] = box.checked;
        updateStatus();
      });
      label.append(box, task);
      return label;
    }));
    updateStatus();
  }

  rows.forEach((row, index) => row.addEventListener('click', () => select(index)));
  controls.forEach(button => button.addEventListener('click', () => {
    chart.dataset.mode = button.dataset.roadmapMode;
    controls.forEach(control => control.setAttribute('aria-pressed', String(control === button)));
  }));
  $('#roadmap-view').addEventListener('change', event => {
    const labels = event.target.value === 'weeks'
      ? ['Weeks 1–2', 'Weeks 3–5', 'Weeks 6–7', 'Weeks 8–9']
      : ['Phase 1', 'Phase 2', 'Phase 3', 'Phase 4'];
    $$('.roadmap-axis span').forEach((label, index) => { label.textContent = labels[index]; });
  });
  function updateZoom() {
    chart.style.setProperty('--zoom', zoom / 100);
    $('#zoom-value').textContent = zoom + '%';
    zoomButtons[0].disabled = zoom === 75;
    zoomButtons[1].disabled = zoom === 150;
  }
  zoomButtons.forEach(button => button.addEventListener('click', () => {
    zoom = Math.max(75, Math.min(150, zoom + Number(button.dataset.zoom) * 25));
    updateZoom();
  }));
  select(0);
  updateZoom();
}

function mountEnquiry() {
  const form = $('#enquiry-example');
  const submit = $('#run-test');
  const complete = $('#complete-test');
  const flight = $('#test-flight');
  const status = $('#run-state');
  const steps = $$('.verification-list li');
  const labels = ['Capturing test enquiry', 'Creating CRM record', 'Preparing sales follow-up', 'Verifying measurement'];
  let running = false;
  submit.disabled = false;

  complete.addEventListener('click', () => {
    $('#crm-action').textContent = 'Sales follow-up complete';
    complete.disabled = true;
    status.textContent = 'Follow-up marked complete';
  });

  function wait() { return new Promise(resolve => setTimeout(resolve, reduced.matches ? 70 : 440)); }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (running) return;
    running = true;
    const values = ['contact', 'company', 'focus'].map(key => $('#example-' + key).value.trim());
    submit.disabled = true;
    submit.textContent = 'Sending test enquiry…';
    complete.disabled = true;
    for (const step of steps) {
      step.classList.remove('is-complete');
      step.querySelector('i').textContent = '';
    }
    ['source', 'contact', 'company', 'focus'].forEach(key => { $('#crm-' + key).textContent = '—'; });
    $('#crm-record').textContent = 'New enquiry';
    $('#crm-title').textContent = 'Opportunity';
    $('#crm-stage').textContent = 'Awaiting test';
    $('#crm-action').textContent = 'Sales follow-up';

    for (const [index, step] of steps.entries()) {
      flight.dataset.step = String(index);
      step.setAttribute('aria-current', 'step');
      status.textContent = labels[index];
      await wait();
      if (index === 0) $('#crm-source').textContent = 'Website enquiry';
      if (index === 1) {
        $('#crm-record').textContent = 'OP-1047';
        $('#crm-title').textContent = 'Opportunity OP-1047';
        $('#crm-stage').textContent = 'Enquiry captured';
        ['contact', 'company', 'focus'].forEach((key, i) => { $('#crm-' + key).textContent = values[i]; });
      }
      if (index === 2) $('#crm-stage').textContent = 'Assigned to sales';
      step.classList.add('is-complete');
      step.removeAttribute('aria-current');
      step.querySelector('i').textContent = '✓';
    }
    delete flight.dataset.step;
    status.textContent = 'Test complete';
    submit.textContent = 'Replay test enquiry';
    submit.disabled = false;
    complete.disabled = false;
    running = false;
  });
}

function mountPerformance() {
  const metrics = {
    enquiries: { label: 'Qualified enquiries', current: [16, 24, 32, 36, 42], previous: [11, 16, 19, 22, 26], max: 50, unit: '' },
    response: { label: 'Median response time', current: [4.1, 3.6, 3, 2.7, 2.4], previous: [5.1, 4.9, 4.5, 4.8, 4.3], max: 6, unit: 'h' },
    rate: { label: 'Opportunity rate', current: [23, 28, 30, 34, 38], previous: [17, 20, 26, 27, 29], max: 50, unit: '%' }
  };
  const goals = {
    organic: 'Prioritise sources that convert into opportunities.',
    paid: 'Review campaign targeting and the enquiry experience on paid landing pages.',
    direct: 'Review where direct enquiries start and keep those entry points easy to find.'
  };
  const buttons = $$('[data-metric]');
  const sourceButtons = $$('[data-source]');
  const periods = $('#chart-period');
  const previous = $('#chart-previous');
  const axis = $('#chart-axis');
  const scale = $('#chart-scale');
  const points = $('#chart-points');
  const tooltip = $('#chart-tooltip');
  let selected = 'enquiries';
  let activePoint = 2;

  function draw() {
    const metric = metrics[selected];
    const count = Number(periods.value);
    const start = 5 - count;
    const compare = previous.getAttribute('aria-pressed') === 'true';
    const coords = values => values.slice(start).map((value, i) => [
      18 + 364 * i / (count - 1), 180 - 180 * value / metric.max
    ]);
    const current = coords(metric.current);
    const comparison = coords(metric.previous);
    const line = coords => 'M' + coords.map(pair => pair.join(' ')).join('L');
    $('#chart-title').textContent = selected === 'response' ? metric.label : metric.label + ' over time';
    $('#chart-line').setAttribute('d', line(current));
    $('#chart-area').setAttribute('d', line(current) + `L382 180L18 180Z`);
    $('#chart-comparison').setAttribute('d', compare ? line(comparison) : '');
    $('#chart-comparison-points').setAttribute('d', compare ? comparison.map(([x, y]) =>
      `M${x - 3} ${y}a3 3 0 1 0 6 0a3 3 0 1 0 -6 0`
    ).join(' ') : '');
    scale.replaceChildren(...Array.from({ length: 6 }, (_, index) => {
      const tick = document.createElement('span');
      tick.textContent = Number((metric.max * (5 - index) / 5).toFixed(1)) + metric.unit;
      return tick;
    }));
    axis.replaceChildren(...current.map((_, i) => {
      const tick = document.createElement('span');
      tick.textContent = 'Week ' + (start + i + 1);
      return tick;
    }));

    function selectPoint(i) {
      activePoint = i;
      const [x, y] = current[i];
      const week = 'Week ' + (start + i + 1);
      points.parentElement.style.setProperty('--point-x', `${x / 4}%`);
      points.parentElement.style.setProperty('--point-y', `${y / 1.8}%`);
      tooltip.style.left = `${Math.max(23, Math.min(77, x / 4))}%`;
      tooltip.style.top = `${y / 1.8}%`;
      const title = document.createElement('b');
      const value = document.createElement('span');
      title.textContent = week;
      value.textContent = 'This period: ' + metric.current[start + i] + metric.unit;
      tooltip.replaceChildren(title, value);
      if (compare) {
        const earlier = document.createElement('span');
        earlier.textContent = 'Previous period: ' + metric.previous[start + i] + metric.unit;
        tooltip.append(earlier);
      }
      Array.from(points.children).forEach((button, index) => button.setAttribute('aria-pressed', String(index === i)));
    }

    points.replaceChildren(...current.map(([x, y], i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.style.left = `${x / 4}%`;
      button.style.top = `${y / 1.8}%`;
      button.setAttribute('aria-label', `Week ${start + i + 1}: ${metric.current[start + i]}${metric.unit}`);
      button.addEventListener('click', () => selectPoint(i));
      button.addEventListener('focus', () => selectPoint(i));
      button.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') selectPoint(i);
      });
      return button;
    }));
    selectPoint(Math.min(activePoint, count - 1));
  }

  buttons.forEach(button => button.addEventListener('click', () => {
    selected = button.dataset.metric;
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    draw();
  }));
  previous.addEventListener('click', () => {
    previous.setAttribute('aria-pressed', String(previous.getAttribute('aria-pressed') !== 'true'));
    draw();
  });
  periods.addEventListener('change', draw);
  sourceButtons.forEach(button => button.addEventListener('click', () => {
    sourceButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    $('#source-action').textContent = goals[button.dataset.source];
  }));
  draw();
}

mountDiscovery();
mountRoadmap();
mountEnquiry();
mountPerformance();
})();
