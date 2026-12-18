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
  $('#scene-count').textContent = String(index + 1).padStart(2, '0') + ' / 04';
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
stageLinks($$('.map-point'));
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

let timer=null;
const testSteps=$$('.test-step'), lines=$$('.test-line');
const messages=['Website accepted a simulated enquiry.','A simulated opportunity was created and assigned.','The follow-up action was prepared. No email was sent.','Source and status recorded in the example. Test complete.'];
function runTest(){
 if(timer!==null)return;
 const btn=$('#run-test');btn.disabled=true;btn.textContent='Testing…';$('#run-state').textContent='Running test';
 testSteps.forEach(s=>{s.classList.remove('running','done');const c=s.querySelector('.check');c.textContent='—';c.setAttribute('aria-label','Pending')});lines.forEach(l=>l.classList.remove('lit'));
 let i=0;
 function start(){
  const s=testSteps[i];s.classList.add('running');const c=s.querySelector('.check');c.textContent='…';c.setAttribute('aria-label','Running');
  $('#test-log').textContent='Testing '+s.querySelector('b').textContent.toLowerCase()+'…';
  timer=setTimeout(()=>{s.classList.remove('running');s.classList.add('done');c.textContent='✓';c.setAttribute('aria-label','Simulated check passed');$('#test-log').textContent=messages[i];if(i<testSteps.length-1){lines[i].classList.add('lit');i++;timer=setTimeout(start,reduced.matches?30:300)}else{timer=null;btn.disabled=false;btn.textContent='Replay test enquiry';$('#run-state').textContent='Example test complete'}},reduced.matches?120:750);
 }
 start();
}
$('#run-test').addEventListener('click',runTest);
const metrics={
 enquiries:{label:'Qualified enquiries',value:'42',vals:[8,12,9,13],axis:['Week 1','Week 2','Week 3','Week 4'],context:'Illustrative month: 8, 12, 9 and 13 qualified enquiries in successive weeks.',action:'Review which enquiries became genuine sales opportunities before investing in more traffic.'},
 response:{label:'Median response time',value:'24 min',vals:[35,29,25,24],axis:['Week 1','Week 2','Week 3','Week 4'],context:'Illustrative weekly review: median first-response times of 35, 29, 25 and 24 minutes. The latest week is shown above.',action:'Check why some enquiries wait longer and refine how they are assigned.'},
 sources:{label:'Enquiries by source',value:'60',vals:[20,18,14,8],axis:['Search','Paid','Direct','Other'],context:'Illustrative month: 20 search, 18 paid, 14 direct and 8 other enquiries.',action:'Compare lead quality by source before deciding where to allocate more budget.'}
};
function metric(key){
 const m=metrics[key];if(!m)return;
 $('#metric-label').textContent=m.label;$('#metric-value').textContent=m.value;$('#metric-context').textContent=m.context;$('#metric-action').textContent=m.action;
 const chart=$('#metric-chart'), axis=$('#metric-axis'), max=Math.max(...m.vals)*1.13;
 chart.replaceChildren();axis.replaceChildren();
 m.vals.forEach((v,i)=>{const b=document.createElement('span');b.style.height=(100*v/max)+'%';chart.append(b);const s=document.createElement('span');s.textContent=m.axis[i];axis.append(s)});
 $$('.metric-choice').forEach(b=>{const selected=b.dataset.metric===key;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected))});
}
$$('.metric-choice').forEach(b=>b.addEventListener('click',()=>metric(b.dataset.metric)));metric('enquiries');

})();
