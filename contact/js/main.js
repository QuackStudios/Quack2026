/* Contact page behaviour. No libraries, no build step. */
(() => {
  "use strict";

  // ── Settings ────────────────────────────────────────────────────────────
  // The form only sends on the live site. Anywhere else it validates, sends nothing, and says so.
  // The Worker behind it lives in contact-worker/ and repeats every check made here.
  const FORM_ENDPOINT = location.origin === "https://quackstudios.com.au" ? "/api/contact" : "";
  const TURNSTILE_SITE_KEY = "0x4AAAAAAG9Gdw5-BF75QTfr";
  const FILE_TYPES = /\.(pdf|docx?|xlsx?|pptx?|txt|csv|rtf|png|jpe?g|gif|webp|heic)$/i;
  const MAX_FILES = 10;
  const MAX_UPLOAD_MB = 4;
  const MAX_UPLOAD = MAX_UPLOAD_MB * 1024 * 1024;

  const $ = (sel, from = document) => from.querySelector(sel);
  const $$ = (sel, from = document) => [...from.querySelectorAll(sel)];
  const root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const hasMouse = matchMedia("(hover: hover) and (pointer: fine)");
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

  $("[data-max-upload]").textContent = MAX_UPLOAD_MB;
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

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
  $$("[data-tilt]").forEach((el) => {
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

  // ── Header menu on small screens: also closes on an outside click ────────
  const menu = $("[data-menu]");
  document.addEventListener("pointerdown", (e) => { if (!menu.contains(e.target)) menu.open = false; });

  // ── The brief sheet ──────────────────────────────────────────────────────
  const page = $("[data-page]");
  const brief = $("[data-brief]");
  const scroller = $("[data-brief-scroll]");
  const veil = $("[data-veil]");
  let opener = null;
  let hideTimer = 0;

  // First stretch of scrolling grows the sheet from inset card to full bleed.
  const trackScroll = () => {
    const gap = parseFloat(getComputedStyle(root).getPropertyValue("--gap"));
    brief.style.setProperty("--p", clamp(scroller.scrollTop / gap, 0, 1).toFixed(4));
  };
  scroller.addEventListener("scroll", trackScroll, { passive: true });

  function openBrief(from) {
    if (root.classList.contains("is-open")) return;
    clearTimeout(hideTimer);
    opener = from || document.activeElement;
    brief.hidden = false;
    scroller.scrollTop = 0;
    trackScroll();
    brief.getBoundingClientRect();            // commit the start position
    root.classList.add("is-open", "is-locked");
    page.inert = true;
    brief.focus({ preventScroll: true });
    if (FORM_ENDPOINT) loadHuman().catch(() => {});
    if (location.hash !== "#brief") history.replaceState(null, "", "#brief");
  }

  function closeBrief() {
    if (!root.classList.contains("is-open")) return;
    root.classList.remove("is-open", "is-locked");
    page.inert = false;
    history.replaceState(null, "", location.pathname + location.search);
    opener?.focus?.({ preventScroll: true });
    hideTimer = setTimeout(() => {
      brief.hidden = true;
      if (!thanks.hidden) resetForm();
    }, calm.matches ? 0 : 520);
  }

  $$("[data-open-brief]").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); openBrief(b); }));
  $$("[data-close-brief]").forEach((b) => b.addEventListener("click", closeBrief));
  veil.addEventListener("click", closeBrief);
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") return menu.open ? (menu.open = false) : closeBrief();
    if (e.key !== "Tab" || !root.classList.contains("is-open")) return;
    const stops = $$("button, input, textarea, a[href]", brief).filter((n) => n.offsetParent && !n.disabled);
    const first = stops[0], last = stops[stops.length - 1], at = document.activeElement;
    if (e.shiftKey && (at === first || at === brief)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
  });

  // ── Form ─────────────────────────────────────────────────────────────────
  const form = $("[data-form]");
  const thanks = $("[data-thanks]");
  const send = $("[data-send]");
  const formError = $("[data-form-error]");

  $$("[data-grow]", form).forEach((area) => {
    area.addEventListener("input", () => {
      area.style.height = "";                 // back to the CSS height, then grow if needed
      if (area.scrollHeight > area.clientHeight) area.style.height = `${area.scrollHeight + 1}px`;
    });
  });

  const looksLikeEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  const looksLikePhone = (v) => v.replace(/\D/g, "").length >= 6;

  function complaint(input) {
    const value = input.value.trim();
    if (input.required && !value) return input.dataset.msg;
    if (input.type === "email" && !looksLikeEmail(value)) return "Please enter a valid email address";
    if (input.type === "tel" && !looksLikePhone(value)) return "Please enter a valid phone number";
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

  // Attachments
  const drop = $("[data-drop]");
  const picker = $("[data-files]");
  const fileList = $("[data-file-list]");
  const fileError = $("[data-file-error]");
  let files = [];
  const size = (b) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);

  function drawFiles() {
    fileList.replaceChildren(...files.map((file) => {
      const li = document.createElement("li");
      const name = document.createElement("span"); name.textContent = file.name;
      const weight = document.createElement("small"); weight.textContent = size(file.size);
      const remove = document.createElement("button");
      remove.type = "button"; remove.textContent = "Remove"; remove.setAttribute("aria-label", `Remove ${file.name}`);
      remove.addEventListener("click", () => { files = files.filter((f) => f !== file); fileError.textContent = ""; drawFiles(); picker.focus(); });
      li.append(name, weight, remove);
      return li;
    }));
  }
  function addFiles(incoming) {
    fileError.textContent = "";
    for (const file of incoming) {
      if (files.some((f) => f.name === file.name && f.size === file.size)) continue;
      if (!FILE_TYPES.test(file.name)) { fileError.textContent = `We can't accept "${file.name}". Please send documents or images.`; continue; }
      if (files.length === MAX_FILES) { fileError.textContent = `You can attach up to ${MAX_FILES} files.`; break; }
      if (files.reduce((sum, f) => sum + f.size, 0) + file.size > MAX_UPLOAD) {
        fileError.textContent = `"${file.name}" would take you over ${MAX_UPLOAD_MB}MB, so we left it out.`;
        continue;
      }
      files.push(file);
    }
    drawFiles();
  }
  picker.addEventListener("change", () => { addFiles(picker.files); picker.value = ""; });
  ["dragenter", "dragover"].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add("is-over"); }));
  ["dragleave", "drop"].forEach((t) => drop.addEventListener(t, () => drop.classList.remove("is-over")));
  drop.addEventListener("drop", (e) => { e.preventDefault(); addFiles(e.dataTransfer.files); });

  function resetForm() {
    form.reset(); files = []; drawFiles(); tried = false;
    fileError.textContent = formError.textContent = "";
    checked.forEach((i) => mark(i, ""));
    $$("[data-grow]", form).forEach((a) => (a.style.height = ""));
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
        human.id = window.turnstile.render("[data-turnstile]", {
          sitekey: TURNSTILE_SITE_KEY, action: "contact", execution: "execute", appearance: "interaction-only", theme: "light",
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
    files.forEach((f) => data.append("documents", f, f.name));

    if (FORM_ENDPOINT) {
      sending = send.disabled = true;
      send.setAttribute("aria-busy", "true");
      $("span", send).textContent = "Sending…";
      let problem = "That didn't send. Nothing you typed is lost, so please try again.";
      try {
        data.set("submissionId", (submissionId ||= crypto.randomUUID()));
        data.set("page", location.href);
        data.set("referrer", document.referrer);
        for (const [key, value] of Object.entries(window.quackAttribution?.() ?? {})) data.set(key, value);
        data.set("cf-turnstile-response", await humanToken());
        const reply = await fetch(FORM_ENDPOINT, { method: "POST", body: data, headers: { Accept: "application/json" }, signal: AbortSignal.timeout(90000) });
        if (!reply.ok) {
          problem = (await reply.json().catch(() => null))?.error || problem;
          throw new Error(`HTTP ${reply.status}`);
        }
      } catch (err) {
        console.error("Brief not sent:", err.message);
        formError.textContent = problem;
        return;
      } finally {
        sending = send.disabled = false;
        send.removeAttribute("aria-busy");
        $("span", send).textContent = "Submit";
      }
      submissionId = "";
      // Counts the lead in GA4 when the page has Google Analytics. No personal data.
      try { window.gtag?.("event", "generate_lead", { form_id: "quack-contact" }); } catch { /* Tracking must never affect the visitor. */ }
    }

    $("[data-thanks-line]").textContent = `Thanks, ${data.get("first_name").trim()}.`;
    $("[data-thanks-note]").textContent = FORM_ENDPOINT
      ? "We'll respond in one business day."
      : "Preview mode: this form isn't connected yet, so nothing was sent.";
    form.hidden = true; thanks.hidden = false;
    scroller.scrollTo({ top: 0, behavior: calm.matches ? "auto" : "smooth" });
    thanks.focus({ preventScroll: true });
  });

  // Shareable link straight to the form
  if (location.hash === "#brief") openBrief($("[data-open-brief]"));
})();
