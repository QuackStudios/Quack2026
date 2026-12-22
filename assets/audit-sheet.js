/* The free audit pull-out form, used by the homepage and /website-audit/.
   Same look and mechanics as the brief sheet on the contact page (contact/css/style.css and contact/js/main.js),
   so change both together. It lives in a shadow root: page styles cannot reach it, and it cannot affect the page.

   In a page:  <form data-audit-bar> with one text input  → opens the sheet with that website filled in
               any element with data-open-audit           → opens the sheet
               a link ending in #request or #request?website=example.com opens it on arrival */
(() => {
  "use strict";

  // Sends only from the live site. Anywhere else it validates, sends nothing, and says so. See contact-worker/.
  const FORM_ENDPOINT = location.origin === "https://quackstudios.com.au" ? "/api/audit" : "";
  const TURNSTILE_SITE_KEY = "0x4AAAAAAG9Gdw5-BF75QTfr";

  const STYLE = `
:host {
  --u: clamp(.875px, 100vw / 1728, 1.1638px);   /* everything but the header scales with the window */

  --ink: #10151f;                              /* near-black text */
  --navy: #112658;                             /* solid buttons */
  --ink-75: rgb(16 21 31 / .75);
  --ink-60: rgb(16 21 31 / .6);
  --ink-40: rgb(16 21 31 / .4);
  --blue: #2467ea;                             /* accent */
  --sky: #8fb8ff;                              /* accent on dark */
  --alert: #d53827;
  --alert-soft: #f05644;
  --line: #c4c4c4;

  --edge: clamp(20px, 4vw, 105px);             /* page sides, lined up with the header */
  --edge-right: clamp(20px, 3.72vw, 99px);
  --display: min(calc(116 * var(--u)), 7.85vw);

  --slam: cubic-bezier(.87, 0, .13, 1);        /* the sheet's in-out */
  --swift: cubic-bezier(.2, .7, .2, 1);
  --settle: cubic-bezier(.2, .62, .22, 1);

  /* brief sheet, resting state. --p runs 0 → 1 as it scrolls to full bleed */
  --gap: 200px;
  --inset: 30px;
  --round: 50px;
  --pad: max(var(--edge), 80px);               /* sheet side padding once the column runs out of room */
  --close-top: 30.5px;                         /* extra offset of the close button at rest */
  --close-side: 60.5px;
  --p: 0;
}
/* The sheet sits above everything on the page it is added to, and takes no styles from it. */
:host {
  all: initial; position: fixed; top: 0; left: 0; width: 0; height: 0; z-index: 2147483000;
  color: var(--ink);
  font: 485 calc(19 * var(--u))/calc(30 * var(--u)) "Quack Sheet", "Helvetica Neue", Arial, sans-serif;
  font-variation-settings: "opsz" 32;
  letter-spacing: -.033em;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  -webkit-text-size-adjust: 100%;
}
*, *::before, *::after { box-sizing: border-box; }
h1, h2, p, ul, fieldset { margin: 0; padding: 0; border: 0; min-width: 0; }
a { color: inherit; }
button, input, textarea { font: inherit; font-variation-settings: inherit; letter-spacing: inherit; color: inherit; }
button { border: 0; padding: 0; background: none; cursor: pointer; }
[hidden] { display: none !important; }
:focus-visible { outline: 2px solid var(--blue); outline-offset: 4px; }
.display {
  font-size: var(--display);
  line-height: .983;
  font-weight: 500;
  letter-spacing: -.0172em;
}
.display--accent { color: var(--blue); letter-spacing: -.0225em; }

.cta {
  display: inline-flex; align-items: center; gap: calc(14 * var(--u));
  height: calc(53.5 * var(--u)); margin-top: calc(34 * var(--u)); padding: 0 calc(21 * var(--u)) 0 calc(20.5 * var(--u)); border-radius: calc(27 * var(--u));
  background: var(--navy); color: #fff; font-size: calc(20 * var(--u)); letter-spacing: -.002em;
  transition: background-color .15s, color .15s;
  transform: translate(var(--tx, 0), var(--ty, 0)) rotate(var(--tr, 0));
}
.cta svg { color: var(--sky); transition: color .22s linear; }
@media (hover: hover) {
  .cta:hover, .cta:hover svg { color: #fff; }
  .cta:hover { background: var(--blue); }
}
.cta:active { background: var(--blue); color: #fff; }

/* 7 ── Brief sheet --------------------------------------------------------- */
.veil {
  position: fixed; inset: 0; z-index: 10; background: rgb(0 0 0 / .5);
  opacity: 0; visibility: hidden;
  transition: opacity .45s linear, visibility 0s .45s;
}
:host(.is-open) .veil { opacity: 1; visibility: visible; transition-delay: 0s; }

.brief { position: fixed; inset: 0; z-index: 20; outline: 0; transform: translateY(calc(100svh - var(--gap))); transition: transform .5s var(--slam); }
:host(.is-open) .brief { transform: none; transition-duration: .8s; }
.brief__scroll { height: 100%; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: rgb(0 0 0 / .5) transparent; }
.brief__gap { height: var(--gap); }
.brief__sheet {
  min-height: 100svh;
  margin: 0 calc(var(--inset) * (1 - var(--p)));
  border-radius: calc(var(--round) * (1 - var(--p))) calc(var(--round) * (1 - var(--p))) 0 0;
  background: #fff;
}
/* keep the column still while the sheet widens around it */
.brief__inner { --col: min(calc(1108 * var(--u)), 100vw - 2 * var(--pad)); width: var(--col); margin-left: calc(50vw - var(--col) / 2 - var(--inset) * (1 - var(--p))); padding: calc(134.5 * var(--u)) 0 calc(101 * var(--u)); }

.brief__close {
  position: absolute;
  top:   calc(var(--gap) * (1 - var(--p)) + 15px + var(--close-top) * (1 - var(--p)));
  right: calc(15px + var(--close-side) * (1 - var(--p)));
  display: grid; place-items: center; width: calc(40 * var(--u)); height: calc(40 * var(--u)); border-radius: 50%;
  background: rgb(0 0 0 / .4); color: #fff;
  transition: background-color .2s linear, color .2s linear;
}
@media (hover: hover) { .brief__close:hover { background: #fff; color: #000; } }

/* 8 ── Form --------------------------------------------------------------- */
.intro { margin-top: calc(48.5 * var(--u)); color: var(--ink-40); }
.intro strong { font-weight: 485; color: var(--ink); }

.form label, .form legend { display: block; padding: 0; line-height: calc(30 * var(--u)); }
.form i { font-style: normal; color: var(--alert); }
.form__row { display: grid; grid-template-columns: 1fr 1fr; column-gap: calc(23 * var(--u)); margin-top: calc(53 * var(--u)); }
.intro + .form__row { margin-top: calc(48 * var(--u)); }
.form__row > legend { float: left; width: 100%; grid-column: 1 / -1; }
.group { margin-top: calc(53.5 * var(--u)); }
.hint { font-weight: 430; margin-top: calc(9 * var(--u)); color: var(--ink-40); }

.field { position: relative; }
.field input, .field textarea {
  display: block; font-weight: 430; width: 100%; margin-top: calc(9 * var(--u)); padding: 0 0 calc(13.5 * var(--u)); border: 0; border-bottom: 1px solid var(--line); border-radius: 0;
  background: none; outline: 0; line-height: calc(30 * var(--u)); resize: none; caret-color: var(--blue);
}
.field input { height: calc(44.5 * var(--u)); }
.field textarea { height: calc(84 * var(--u)); overflow: hidden; }
.field::after {                               /* two-pixel line while focused */
  content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 2px; background: var(--blue);
  opacity: 0; transition: opacity .2s linear; pointer-events: none;
}
.field:focus-within::after { opacity: 1; }
.field:has(.oops:not(:empty))::after { bottom: calc(39.5 * var(--u)); }
.field.is-wrong::after { background: var(--alert); }
.field.is-wrong label { color: var(--alert); }
.field.is-wrong ::placeholder { color: rgb(213 56 39 / .55); }
.field:not(.is-wrong) :focus::placeholder { color: rgb(36 103 234 / .5); }
.field--wide { margin-top: calc(53 * var(--u)); }
::placeholder { color: var(--ink-40); opacity: 1; transition: color .2s linear; }

.ticks { display: flex; flex-wrap: wrap; gap: calc(12 * var(--u)) calc(23.5 * var(--u)); margin: calc(10 * var(--u)) 0 calc(-4 * var(--u)); }
.form .tick { display: flex; align-items: center; height: calc(29 * var(--u)); color: var(--ink-75); cursor: pointer; }
.tick input {
  appearance: none; -webkit-appearance: none; flex: none; display: grid; place-items: center;
  width: calc(21 * var(--u)); height: calc(21 * var(--u)); margin: 0 calc(11 * var(--u)) 0 0;
  border: 1px solid #a7a7a7; border-radius: calc(4 * var(--u)); background: #fff; cursor: pointer; transition: border-color .18s;
}
.tick input::before {
  content: ""; width: calc(11 * var(--u)); height: calc(11 * var(--u)); border-radius: 2px; background: var(--blue);
  transform: scale(0); transition: transform .28s cubic-bezier(.3, 1.6, .5, 1);
}
.tick:hover input, .tick input:checked { border-color: var(--blue); }
.tick input:checked::before { transform: none; }

.box {
  display: block; width: 100%; height: calc(157.5 * var(--u)); margin-top: calc(13 * var(--u)); padding: calc(14 * var(--u)) calc(21 * var(--u)); border: 1px solid var(--line); border-radius: calc(12 * var(--u));
  background: none; outline: 0; resize: vertical; caret-color: var(--blue); transition: border-color .2s;
}
.box:hover { border-color: #a7a7a7; }
.box:focus { border-color: var(--ink); }

.oops { color: var(--alert-soft); font-size: calc(15 * var(--u)); line-height: calc(20 * var(--u)); }
.oops:not(:empty) { margin-top: calc(10 * var(--u)); }
.field .oops:not(:empty) { height: calc(20 * var(--u)); margin: calc(14 * var(--u)) 0 calc(5.5 * var(--u)); white-space: nowrap; }

.trap { position: absolute; left: -9999px; width: 1px; height: 1px; overflow: hidden; }
.human { display: grid; justify-items: center; }

.send {
  display: grid; place-items: center; width: 100%; height: calc(55.5 * var(--u)); margin-top: calc(57 * var(--u)); border-radius: calc(28 * var(--u));
  background: var(--blue); color: #fff; font-size: calc(18 * var(--u)); letter-spacing: -.012em; transition: background-color .22s linear, color .22s linear;
}
@media (hover: hover) { .send:hover { background: var(--navy); } }
.send[aria-busy="true"] { pointer-events: none; opacity: .6; }
.oops--form { text-align: center; }

.thanks { outline: 0; animation: rise .7s var(--swift); }
@keyframes rise { from { opacity: 0; transform: translateY(24px); } }

@media (max-width: 991px) {
  :host { --edge: clamp(18px, 4vw, 42px); --edge-right: var(--edge); --pad: 90px; --inset: 30px; --round: 44px; --display: 60px; }
  .brief__inner { padding-top: 90px; }
}
@media (max-width: 640px) {
  :host { --pad: 45px; --inset: 15px; --round: 34px; --close-top: 15px; --close-side: 30px; }
  .brief__sheet .display { font-size: min(36px, 9.2vw); line-height: 1.1; }
  .brief__inner { padding: 44px 0 64px; }
  .intro { line-height: 20px; }
  .form__row { grid-template-columns: 1fr; row-gap: 46px; }
  .form__row > .field--bare { margin-top: -46px; }
  .form__row > .field--bare + .field--bare { margin-top: -14px; }
}
@media (max-width: 420px) { :host { --edge: 16px; } }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition-duration: .01ms !important; transition-delay: 0s !important; }
}
.fine { margin-top: calc(18 * var(--u)); text-align: center; font-weight: 430; font-size: calc(15 * var(--u)); line-height: calc(22 * var(--u)); color: var(--ink-60); }
.fine a { text-underline-offset: 2px; }
`;

  const MARKUP = `
  <div class="veil" data-veil></div>
  <div class="brief" data-brief role="dialog" aria-modal="true" aria-labelledby="brief-title" tabindex="-1" hidden>
    <div class="brief__scroll" data-brief-scroll>
      <div class="brief__gap" data-close-brief></div>
      <div class="brief__sheet"><div class="brief__inner">
        <form class="form" data-form novalidate>
          <h2 class="display display--accent" id="brief-title">Let's take a look.</h2>
          <p class="intro"><strong>Fill in the blanks and we'll review your website for free.</strong><br>We'll email you a personalised report with what to improve first.</p>
          <div class="form__row">
            <div class="field">
              <label for="f-first">First name<i>*</i></label>
              <input id="f-first" name="first_name" maxlength="70" type="text" placeholder="Your first name" autocomplete="given-name" required data-msg="Please enter your first name">
            </div>
            <div class="field">
              <label for="f-last">Last name<i>*</i></label>
              <input id="f-last" name="last_name" maxlength="70" type="text" placeholder="Your last name" autocomplete="family-name" required data-msg="Please enter your last name">
            </div>
          </div>
          <fieldset class="form__row">
            <legend>How shall we contact you?<i>*</i></legend>
            <div class="field field--bare">
              <input name="phone" maxlength="35" type="tel" placeholder="Phone Number" aria-label="Phone number" autocomplete="tel" required data-msg="Please enter your phone number">
            </div>
            <div class="field field--bare">
              <input name="email" maxlength="254" type="email" placeholder="Email Address" aria-label="Email address" autocomplete="email" required data-msg="Please enter your email address">
            </div>
          </fieldset>
          <div class="form__row">
            <div class="field">
              <label for="f-company">Name of your company?<i>*</i></label>
              <input id="f-company" name="company" maxlength="150" type="text" placeholder="Widgets, Inc" autocomplete="organization" required data-msg="Please enter your company name">
            </div>
            <div class="field">
              <label for="f-website">Your website<i>*</i></label>
              <input id="f-website" name="website" maxlength="300" type="text" inputmode="url" autocapitalize="none" spellcheck="false" placeholder="example.com.au" autocomplete="url" required data-msg="Please enter your website address">
            </div>
          </div>
          <fieldset class="group">
            <legend>What should we look at?</legend>
            <p class="hint">Select all that may apply</p>
            <div class="ticks">
            <label class="tick"><input type="checkbox" name="type" value="Design &amp; branding"><span>Design &amp; branding</span></label>
            <label class="tick"><input type="checkbox" name="type" value="Copy &amp; messaging"><span>Copy &amp; messaging</span></label>
            <label class="tick"><input type="checkbox" name="type" value="UX &amp; mobile experience"><span>UX &amp; mobile experience</span></label>
            <label class="tick"><input type="checkbox" name="type" value="Conversion &amp; lead generation"><span>Conversion &amp; lead generation</span></label>
            <label class="tick"><input type="checkbox" name="type" value="SEO &amp; performance"><span>SEO &amp; performance</span></label>
            </div>
          </fieldset>
          <div class="group">
            <label for="f-about">What would you like your website to do better?</label>
            <p class="hint" id="h-about">Tell us about your goals, or any pages you want us to check</p>
            <textarea class="box" id="f-about" name="about" maxlength="4000" aria-describedby="h-about"></textarea>
          </div>
          <div class="field field--wide">
            <label for="f-source">How did you hear about us?</label>
            <input id="f-source" name="source" maxlength="200" type="text" placeholder="From a friend? From Google?">
          </div>
          <div class="trap" aria-hidden="true">
            <label for="f-fax">Leave this blank</label>
            <input id="f-fax" name="confirm_fax" type="text" tabindex="-1" autocomplete="off">
          </div>
          <div class="human"><slot></slot></div>
          <button class="send" type="submit" data-send><span>Get my free audit</span></button>
          <p class="oops oops--form" data-form-error role="alert"></p>
          <p class="fine">We'll use these details to review your website and send your report. <a href="/website-audit/#privacy" target="_blank">Privacy</a></p>
        </form>
        <div class="thanks" data-thanks tabindex="-1" hidden>
          <h2 class="display display--accent">Got it. We're on it.</h2>
          <p class="intro"><strong data-thanks-line>Thanks for your request.</strong><br><span data-thanks-note></span></p>
          <button class="cta" type="button" data-close-brief data-tilt><span>Back to the page</span></button>
        </div>
      </div></div>
    </div>
    <button class="brief__close" type="button" data-close-brief aria-label="Close the audit form">
      <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M.6.6l14.8 14.8M15.4.6L.6 15.4"/></svg>
    </button>
  </div>
`;

  const $ = (sel, from = sheet) => from.querySelector(sel);
  const $$ = (sel, from = sheet) => [...from.querySelectorAll(sel)];
  const root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const hasMouse = matchMedia("(hover: hover) and (pointer: fine)");
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

  /** "example.com.au" → "https://example.com.au". Empty when it is not a public website. The Worker checks again. */
  function websiteAddress(typed) {
    const value = typed.trim();
    try {
      const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(value) ? value : `https://${value}`);
      const ok = /^https?:$/.test(url.protocol) && !url.username && !url.password && !url.port && /^([a-z\d-]+\.)+[a-z][a-z\d-]*[a-z\d]$/.test(url.hostname);
      return ok && url.href.length <= 300 ? url.href.replace(/^(https?:\/\/[^/]+)\/$/, "$1") : "";
    } catch { return ""; }
  }

  const host = document.createElement("quack-audit-sheet");
  host.setAttribute("data-lenis-prevent", "");   // the homepage's smooth scrolling leaves the sheet alone
  const sheet = host.attachShadow({ mode: "open" });
  sheet.innerHTML = `<style>${STYLE}</style>${MARKUP}`;
  const humanSpot = document.createElement("div"); // stays outside the shadow root, where Turnstile expects it
  host.append(humanSpot);
  document.body.append(host);
  // Fonts cannot be declared inside a shadow root. This one downloads only when the sheet first shows.
  document.fonts.add(new FontFace("Quack Sheet", 'url("/contact/assets/fonts/inter-display.woff2") format("woff2")', { weight: "100 900", display: "swap" }));

  // ── Spring: a tiny stepper that sleeps once everything has settled ───────
  function spring(keys, paint, { pull = 210, drag = 21 } = {}) {
    const now = {}, goal = {}, speed = {};
    keys.forEach((k) => (now[k] = goal[k] = speed[k] = 0));
    let raf = 0, last = 0;

    const step = (t) => {
      const dt = Math.min((t - last) / 1000, 1 / 30) || 1 / 60;
      last = t;
      let moving = false;
      for (const k of keys) {
        speed[k] += ((goal[k] - now[k]) * pull - speed[k] * drag) * dt;
        now[k] += speed[k] * dt;
        if (Math.abs(goal[k] - now[k]) > 0.005 || Math.abs(speed[k]) > 0.05) moving = true;
        else { now[k] = goal[k]; speed[k] = 0; }
      }
      paint(now);
      raf = moving ? requestAnimationFrame(step) : 0;
    };

    return {
      to(next) {
        Object.assign(goal, next);
        if (calm.matches) return this.jump(next);
        if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
      },
      jump(next) {
        Object.assign(goal, next); Object.assign(now, next);
        keys.forEach((k) => (speed[k] = 0));
        paint(now);
      },
    };
  }

  // ── Buttons that lean where you press them ───────────────────────────────
  $$("[data-tilt]", sheet).forEach((el) => {
    const lean = spring(["x", "y", "r"], (v) => {
      el.style.setProperty("--tx", `${v.x.toFixed(2)}px`);
      el.style.setProperty("--ty", `${v.y.toFixed(2)}px`);
      el.style.setProperty("--tr", `${v.r.toFixed(3)}deg`);
    }, { pull: 190, drag: 19 });

    el.addEventListener("pointermove", (e) => {
      if (!hasMouse.matches) return;
      const box = el.getBoundingClientRect();
      const dx = e.clientX - (box.left + box.width / 2);
      const dy = e.clientY - (box.top + box.height / 2);
      // Same idea as pushing on a sign hung from its middle.
      lean.to({ x: dx * 0.045, y: dy * 0.12, r: clamp(dx * dy * 0.0036, -4, 4) });
    });
    el.addEventListener("pointerleave", () => lean.to({ x: 0, y: 0, r: 0 }));
  });

  // ── The sheet ────────────────────────────────────────────────────────────
  const brief = $("[data-brief]");
  const scroller = $("[data-brief-scroll]");
  const veil = $("[data-veil]");
  let opener = null;
  let hideTimer = 0;
  let quiet = [];                             // what this sheet made inert, and must release

  // First stretch of scrolling grows the sheet from inset card to full bleed.
  const trackScroll = () => {
    const gap = parseFloat(getComputedStyle(host).getPropertyValue("--gap"));
    brief.style.setProperty("--p", clamp(scroller.scrollTop / gap, 0, 1).toFixed(4));
  };
  scroller.addEventListener("scroll", trackScroll, { passive: true });

  function openSheet(from, website) {
    if (host.classList.contains("is-open")) return;
    clearTimeout(hideTimer);
    if (!thanks.hidden) resetForm();
    if (website) { form.elements.website.value = website; mark(form.elements.website, ""); }
    opener = from || document.activeElement;
    brief.hidden = false;
    scroller.scrollTop = 0;
    trackScroll();
    brief.getBoundingClientRect();            // commit the start position
    host.classList.add("is-open");
    root.style.overflow = "hidden";
    quiet = [...document.body.children].filter((el) => el !== host && !el.inert);
    quiet.forEach((el) => (el.inert = true));
    brief.focus({ preventScroll: true });
    if (FORM_ENDPOINT) loadHuman().catch(() => {});
    if (location.hash !== "#request") history.replaceState(history.state, "", "#request");
  }

  function closeSheet() {
    if (!host.classList.contains("is-open")) return;
    host.classList.remove("is-open");
    root.style.overflow = "";
    quiet.forEach((el) => (el.inert = false));
    history.replaceState(history.state, "", location.pathname + location.search);
    opener?.focus?.({ preventScroll: true });
    hideTimer = setTimeout(() => {
      brief.hidden = true;
      if (!thanks.hidden) resetForm();
    }, calm.matches ? 0 : 520);
  }

  $$("[data-close-brief]").forEach((b) => b.addEventListener("click", closeSheet));
  veil.addEventListener("click", closeSheet);
  addEventListener("keydown", (e) => {
    if (!host.classList.contains("is-open")) return;
    if (e.key === "Escape") return closeSheet();
    if (e.key !== "Tab") return;
    const stops = $$("button, input, textarea, a[href]", brief).filter((n) => n.offsetParent && !n.disabled && n.tabIndex >= 0);
    const first = stops[0], last = stops[stops.length - 1], at = sheet.activeElement;
    if (e.shiftKey && (at === first || at === brief)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
  });

  // ── Form ─────────────────────────────────────────────────────────────────
  const form = $("[data-form]");
  const thanks = $("[data-thanks]");
  const send = $("[data-send]");
  const sendLabel = $("span", send).textContent;
  const formError = $("[data-form-error]");

  const looksLikeEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  const looksLikePhone = (v) => v.replace(/\D/g, "").length >= 6;

  function complaint(input) {
    const value = input.value.trim();
    if (input.required && !value) return input.dataset.msg;
    if (input.type === "email" && !looksLikeEmail(value)) return "Please enter a valid email address";
    if (input.type === "tel" && !looksLikePhone(value)) return "Please enter a valid phone number";
    if (input.name === "website" && !websiteAddress(value)) return "Please enter a valid website, like example.com.au";
    return "";
  }

  function mark(input, message) {
    const field = input.closest(".field");
    let note = $(".oops", field);
    if (!note) {
      note = document.createElement("p");
      note.className = "oops";
      note.id = `oops-${input.name}`;
      field.append(note);
    }
    note.textContent = message;
    field.classList.toggle("is-wrong", Boolean(message));
    if (message) { input.setAttribute("aria-invalid", "true"); input.setAttribute("aria-describedby", note.id); }
    else { input.removeAttribute("aria-invalid"); input.removeAttribute("aria-describedby"); }
    return !message;
  }

  const checked = $$("[required]", form);
  let tried = false;
  checked.forEach((input) => {
    input.addEventListener("blur", () => { if (tried || input.value.trim()) mark(input, complaint(input)); });
    input.addEventListener("input", () => {
      if (!tried && !input.closest(".field").classList.contains("is-wrong")) return;
      mark(input, complaint(input));
    });
  });

  function resetForm() {
    form.reset(); tried = false;
    formError.textContent = "";
    checked.forEach((i) => mark(i, ""));
    form.hidden = false; thanks.hidden = true;
  }

  // ── Turnstile: loads when the sheet opens, and makes a fresh token for every attempt ──
  let humanReady;
  function loadHuman() {
    return (humanReady ??= new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.onerror = () => reject(new Error("Turnstile did not load"));
      script.onload = () => {
        const human = { settle: null };
        const done = (error, token) => { const settle = human.settle; human.settle = null; settle?.(error, token); };
        human.id = window.turnstile.render(humanSpot, {
          sitekey: TURNSTILE_SITE_KEY, action: "audit", execution: "execute", appearance: "interaction-only", theme: "light",
          "response-field": false,
          callback: (token) => done(null, token),
          "error-callback": () => { done(new Error("Turnstile failed")); return true; },
          "timeout-callback": () => done(new Error("Turnstile timed out")),
        });
        resolve(human);
      };
      document.head.append(script);
    }).catch((err) => { humanReady = null; throw err; }));
  }
  async function humanToken() {
    const human = await loadHuman();
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => human.settle?.(new Error("Turnstile timed out")), 120000);
      human.settle = (error, token) => { clearTimeout(timer); human.settle = null; error ? reject(error) : resolve(token); };
      window.turnstile.reset(human.id);
      window.turnstile.execute(human.id);
    });
  }

  let submissionId = "";                      // kept until a submission succeeds, so a retry is never a duplicate
  let sending = false;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (sending) return;
    tried = true;
    formError.textContent = "";
    const wrong = checked.filter((i) => !mark(i, complaint(i)));
    if (wrong.length) {
      wrong[0].focus({ preventScroll: true });
      wrong[0].scrollIntoView({ block: "center", behavior: calm.matches ? "auto" : "smooth" });
      return;
    }

    const data = new FormData(form);
    if (FORM_ENDPOINT) {
      sending = send.disabled = true;
      send.setAttribute("aria-busy", "true");
      $("span", send).textContent = "Sending…";
      let problem = "That didn't send. Nothing you typed is lost, so please try again.";
      try {
        data.set("submissionId", (submissionId ||= crypto.randomUUID()));
        data.set("page", location.origin + location.pathname + location.search);
        data.set("referrer", document.referrer);
        for (const [key, value] of Object.entries(window.quackAttribution?.() ?? {})) data.set(key, value);
        data.set("cf-turnstile-response", await humanToken());
        const reply = await fetch(FORM_ENDPOINT, { method: "POST", body: data, headers: { Accept: "application/json" }, signal: AbortSignal.timeout(90000) });
        if (!reply.ok) {
          problem = (await reply.json().catch(() => null))?.error || problem;
          throw new Error(`HTTP ${reply.status}`);
        }
      } catch (err) {
        console.error("Audit request not sent:", err.message);
        formError.textContent = problem;
        return;
      } finally {
        sending = send.disabled = false;
        send.removeAttribute("aria-busy");
        $("span", send).textContent = sendLabel;
      }
      submissionId = "";
      // Counts the lead in GA4 when the page has Google Analytics. No personal data.
      try { window.gtag?.("event", "generate_lead", { form_id: "quack-audit" }); } catch { /* Tracking must never affect the visitor. */ }
    }

    $("[data-thanks-line]").textContent = `Thanks, ${data.get("first_name").trim()}.`;
    $("[data-thanks-note]").textContent = FORM_ENDPOINT
      ? "We'll review your website and email you your report."
      : "Preview mode: this form only sends from quackstudios.com.au, so nothing was sent.";
    form.hidden = true; thanks.hidden = false;
    scroller.scrollTo({ top: 0, behavior: calm.matches ? "auto" : "smooth" });
    thanks.focus({ preventScroll: true });
  });

  // ── Ways in from the page ────────────────────────────────────────────────
  const bars = $$("form[data-audit-bar]", document);
  bars.forEach((bar) => {
    const input = $("input", bar);
    input.addEventListener("input", () => input.setCustomValidity(""));
    bar.addEventListener("submit", (e) => {
      e.preventDefault();
      const website = websiteAddress(input.value);
      if (website) return openSheet($("button", bar), website);
      input.setCustomValidity("Please enter your website, like example.com.au");
      input.reportValidity();
    });
  });
  $$("[data-open-audit]", document).forEach((el) => el.addEventListener("click", (e) => {
    e.preventDefault();
    openSheet(el, websiteAddress($("input", bars[0] ?? document)?.value ?? ""));
  }));
  function openFromAddress() {
    const link = /^#request(?:\?(.*))?$/.exec(location.hash);
    if (link) openSheet(null, websiteAddress(new URLSearchParams(link[1]).get("website") ?? ""));
  }
  openFromAddress();
  addEventListener("hashchange", openFromAddress);
})();
