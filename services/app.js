'use strict';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const reveals=$$('.reveal');
if(!reduced && 'IntersectionObserver' in window){
  document.body.classList.add('motion');
  const observer = new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in-view');observer.unobserve(e.target)}}),{threshold:0.11});
  reveals.forEach(el=>observer.observe(el));
}
const sections=$$('.chapter'), links=$$('.section-nav-inner a');
let frame=0; function sync(){frame=0;const top=window.innerHeight*.37;let current=sections[0].id; for(const section of sections){if(section.getBoundingClientRect().top<=top)current=section.id}links.forEach(a=>{const active=a.dataset.anchor===current;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});const max=document.documentElement.scrollHeight-window.innerHeight;$('.reading-progress').style.width=(max>0?Math.min(100,100*window.scrollY/max):0)+'%'}
window.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(sync)},{passive:true});window.addEventListener('resize',sync);sync();
function selectButtons(selector,active){$$(selector).forEach(b=>{const on=b===active;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))})}
const content={brand:'Brand — the colours, typography and visual identity establish a consistent foundation.',website:'Website — the identity becomes a responsive digital experience, designed around the customer’s next action.',copy:'Copy — refine the message, clarify the value proposition and guide visitors toward the primary action.'};
$$('[data-build]').forEach(b=>b.addEventListener('click',()=>{selectButtons('[data-build]',b);$('.design-scene').dataset.mode=b.dataset.build;$('#build-caption').textContent=content[b.dataset.build]}));
$$('[data-search]').forEach(b=>b.addEventListener('click',()=>{selectButtons('[data-search]',b);const paid=b.dataset.search==='paid';$('.search-scene').dataset.mode=b.dataset.search;$('.sponsored').hidden=!paid;$('#traffic-source').textContent=paid?'Paid search':'Organic search';$('#search-caption').textContent=paid?'Google Ads — target relevant commercial searches and connect the campaign to a purposeful landing page.':'SEO — improve the technical structure and content that helps relevant customers find you organically.'}));
const flow=[
 ['New enquiry','Unassigned','Enquiry received','A new consultation request has been captured.','Capture — the example website sends a structured enquiry into the workflow.'],
 ['Qualified','Unassigned','Project details checked','The request meets the example qualification criteria.','Qualify — collect relevant details and apply configured business rules.'],
 ['Assigned','Sales team','Opportunity assigned','The CRM record has an owner and a next step.','Route — create or update the opportunity, assign ownership and notify the team.'],
 ['Follow-up sent','Sales team','Example response prepared','The workflow prepares a timely, personalised response.','Follow up — use the enquiry context to coordinate a response and reminders.'],
 ['Consultation booked','Sales team','Booking confirmed','The example calendar and CRM stage are updated.','Book — a confirmed consultation updates the opportunity; your team can take it from here.']
];
let flowTimer=null,step=-1;
function showFlow(i){step=i;$$('.flow-step').forEach((b,j)=>{b.classList.toggle('active',j===i);b.classList.toggle('done',j<i);b.querySelector('.step-state').textContent=j<i?'✓':String(j+1);b.setAttribute('aria-pressed',String(j===i))});$$('.flow-line').forEach((l,j)=>l.classList.toggle('lit',j<i));const d=flow[i];$('#record-stage').textContent=d[0];$('#record-owner').textContent=d[1];$('#record-event').textContent=d[2];$('#record-detail').textContent=d[3];$('#flow-caption').textContent=d[4];$('#flow-status').textContent=i===4?'Example workflow complete':'Step '+(i+1)+' of 5'}
function stopFlow(){if(flowTimer!==null){clearTimeout(flowTimer);flowTimer=null}$('#run-flow').disabled=false;$('#run-flow').innerHTML='Replay example <span>▶</span>'}
function advance(i){showFlow(i);if(i<4){flowTimer=setTimeout(()=>advance(i+1),reduced?320:1150)}else{stopFlow()}}
$('#run-flow').addEventListener('click',()=>{stopFlow();$('#run-flow').disabled=true;$('#run-flow').textContent='Running…';advance(0)});
$$('[data-flow]').forEach(b=>{b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>{stopFlow();showFlow(Number(b.dataset.flow))})});
const bars=$('#health-bars');
for(let i=0;i<36;i++){const b=document.createElement('b');b.style.height=(61+(i*19)%37)+'%';bars.appendChild(b)}
const checks=$$('.check-result');let checkTimer=null;
function runCheck(){const btn=$('#run-check');btn.disabled=true;btn.textContent='Checking…';checks.forEach(c=>{c.textContent='Pending';c.classList.remove('complete')});bars.classList.add('checking');let i=0;function next(){if(i<checks.length){checks[i].textContent='✓ Example passed';checks[i].classList.add('complete');i++;$('#check-status').textContent='Simulated check '+i+' of '+checks.length+' complete.';checkTimer=setTimeout(next,reduced?150:700)}else{bars.classList.remove('checking');btn.disabled=false;btn.textContent='Repeat example check';$('#check-status').textContent='Example complete — no live website was checked.';checkTimer=null}}next()}
$('#run-check').addEventListener('click',runCheck);
