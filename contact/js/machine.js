/* The 3D lead machine, drawn live from ready-rendered parts. No libraries.
   The parts were rendered from source-3d/lead_machine.py. This file only moves
   them, using the same camera, so it stays sharp on any screen. */
(() => {
  "use strict";

  /* parts:start (written by source-3d/pack_layers.py) */
  const PARTS = {"camera":[3649.764755,1010.266113,-305.789309,46753.371277,-23.047821,-263.437428,-3580.096622,24886.307373,0.084922,0.970662,-0.224951,34.393665],
    "window":[0.97437,-0.224643,-0.011773,-1.22,0.224951,0.973035,0.050995,0.72,0.0,-0.052336,0.99863,2.28],
    "sprites":{"set":[0,0,782,486,-383.36,-413.57],
    "box_shade":[0,490,358,284,-169.72,-222.96],
    "floor":[0,778,962,274,-429.36,-159.57],
    "box":[786,0,170,206,-83.72,-186.96],
    "bar3":[960,0,26,128,-13.33,-124.99],
    "chat":[990,0,138,114,-69.82,-45.45],
    "bar2":[362,490,26,98,-13.77,-95.19],
    "gear0":[392,490,98,98,-47.19,-47.42],
    "gear1":[494,490,98,98,-47.19,-47.42],
    "gear2":[596,490,98,98,-47.19,-47.42],
    "gear3":[698,490,100,98,-49.19,-47.42],
    "gear4":[802,490,100,98,-49.19,-47.42],
    "gear5":[906,490,100,98,-49.19,-47.42],
    "gear6":[1010,490,100,98,-49.19,-47.42],
    "gear7":[966,778,100,98,-49.19,-47.42],
    "gear8":[0,1056,100,98,-49.19,-47.42],
    "gear9":[104,1056,100,98,-49.19,-47.42],
    "gear10":[208,1056,100,98,-49.19,-47.42],
    "gear11":[312,1056,100,98,-49.19,-47.42],
    "gear12":[416,1056,100,98,-49.19,-47.42],
    "gear13":[520,1056,100,98,-49.19,-47.42],
    "gear14":[624,1056,98,98,-47.19,-47.42],
    "gear15":[726,1056,98,98,-47.19,-47.42],
    "pointer":[1070,778,60,88,-1.31,-0.38],
    "pointer_shade":[828,1056,162,86,-57.31,-6.38],
    "code":[994,1056,132,82,-66.28,-41.74],
    "card":[0,1158,110,76,-55.38,-73.42],
    "bar1":[1114,490,26,74,-14.05,-71.41],
    "cta":[114,1158,126,54,-61.96,-25.65],
    "bar0":[244,1158,26,46,-12.18,-43.63],
    "badge":[274,1158,40,40,-19.84,-20.01],
    "ribs":[318,1158,552,36,-4.83,-24.16],
    "bulb":[874,1158,30,28,-14.59,-34.02],
    "knob_off":[908,1158,28,28,-14.66,-13.35],
    "knob_on":[940,1158,28,28,-14.66,-13.35],
    "pile_shade":[972,1158,146,26,-76.0,-19.72],
    "dot":[0,1238,20,20,-9.4,-10.5],
    "card_shade":[24,1238,106,18,-51.38,-3.42]}};
  /* parts:end */

  const canvas = document.querySelector("[data-machine]");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const narrow = matchMedia("(max-width: 991px)");

  // The slice of the 1920 × 1080 scene this canvas covers
  const VIEW = { x: 780, y: 150, w: 1120, h: 750 };
  const LOOP = 4;                               // seconds from one lead to the next

  // ── Maths ────────────────────────────────────────────────────────────────
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const mix = (a, b, x) => a + (b - a) * x;
  const smooth = (x) => x * x * x * (x * (6 * x - 15) + 10);
  const ease = (x) => x * x * (3 - 2 * x);
  const back = (x, s = 1.7) => { x -= 1; return x * x * ((s + 1) * x + s) + 1; };
  const mod = (a, n) => ((a % n) + n) % n;
  const pulse = (t, c, w) => smooth(clamp(1 - Math.abs(mod(t - c + LOOP / 2, LOOP) - LOOP / 2) / w));
  const { sin, cos, exp, PI, floor } = Math;
  const TURN = 2 * PI, DEG = PI / 180;

  // World position → scene pixels, through the camera the parts were rendered with
  const C = PARTS.camera, W = PARTS.window;
  const project = ([x, y, z]) => {
    const w = C[8] * x + C[9] * y + C[10] * z + C[11];
    return [(C[0] * x + C[1] * y + C[2] * z + C[3]) / w, (C[4] * x + C[5] * y + C[6] * z + C[7]) / w, w];
  };
  const onWindow = (x, y, z) => [0, 4, 8].map((r) => W[r] * x + W[r + 1] * y + W[r + 2] * z + W[r + 3]);

  // ── Drawing ──────────────────────────────────────────────────────────────
  let atlas = null, density = 1;                // atlas pixels per scene pixel
  let unit = 1;                                 // canvas pixels per scene pixel

  // Draws a part with its anchor at a world position. "from" is where it stood when rendered.
  function put(name, at, { from, sx = 1, sy = 1, turn = 0, alpha = 1 } = {}) {
    if (alpha <= 0.004 || sx <= 0.004) return;
    const [ax, ay, w, h, ox, oy] = PARTS.sprites[name];
    const [X, Y, depth] = project(at);
    const near = from ? project(from)[2] / depth : 1;
    const c = cos(turn) * unit * near, s = sin(turn) * unit * near;
    ctx.globalAlpha = Math.min(alpha, 1);
    ctx.setTransform(c * sx, s * sx, -s * sy, c * sy, (X - VIEW.x) * unit, (Y - VIEW.y) * unit);
    ctx.drawImage(atlas, ax * density, ay * density, w * density, h * density, ox, oy, w, h);
  }

  // The cog was rendered at 16 angles per tooth. Turn the two nearest ones to the exact
  // angle and blend them, so it rotates continuously at any speed.
  const cog = document.createElement("canvas"), cogCtx = cog.getContext("2d");
  const COG_R = 60, COG_STEPS = 16, COG_TEETH = 9;
  function putCog(at, teeth, { sx, sy }) {
    const [X, Y] = project(at), [ax, ay, az] = at;
    const [x1, y1] = project([ax + 0.5, ay, az]), [x2, y2] = project([ax, ay, az + 0.5]);
    const a = x1 - X, b = y1 - Y, c = x2 - X, d = y2 - Y, det = a * d - b * c;   // the cog's face, as the camera sees it
    const px = (X - VIEW.x) * unit, py = (Y - VIEW.y) * unit, r = Math.ceil(COG_R * unit);
    const left = floor(px) - r, top = floor(py) - r;
    if (cog.width !== r * 2) { cog.width = cog.height = r * 2; cogCtx.imageSmoothingQuality = "high"; }
    cogCtx.setTransform(1, 0, 0, 1, 0, 0); cogCtx.clearRect(0, 0, r * 2, r * 2);
    cogCtx.globalCompositeOperation = "lighter";
    const step = mod(teeth, 1) * COG_STEPS, i = floor(step), f = step - i;
    for (const [frame, weight, past] of [[i, 1 - f, f], [i + 1, f, f - 1]]) {
      const [tx, ty, w, h, ox, oy] = PARTS.sprites[`gear${frame % COG_STEPS}`];
      const turn = (past * TURN) / COG_TEETH / COG_STEPS, k = cos(turn), s = sin(turn);
      const xa = a * k - c * s, ya = b * k - d * s, xb = a * s + c * k, yb = b * s + d * k;   // face axes after turning
      cogCtx.globalAlpha = weight;
      cogCtx.setTransform(
        ((xa * d - xb * b) / det) * unit * sx, ((ya * d - yb * b) / det) * unit * sy,
        ((xb * a - xa * c) / det) * unit * sx, ((yb * a - ya * c) / det) * unit * sy, px - left, py - top);
      cogCtx.drawImage(atlas, tx * density, ty * density, w * density, h * density, ox, oy, w, h);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    ctx.drawImage(cog, left, top);
  }

  // ── The set, in the same units as the 3D file ────────────────────────────
  const TOP = 0.56, BELT_Y = -1.12, BELT_Z = TOP + 0.26, BELT_FROM = -2.95, BELT_TO = 1.98, PITCH = 0.28;
  const BOX_X = 0.62, BOX_H = 1.66, BOX_FRONT = -0.62;
  const CARD_W = 0.98, CARD_H = 0.68;
  const SPEED = (PITCH * 14) / LOOP;            // whole ribs per loop, so the belt never jumps
  const LAND_X = -2.35, T_LAND = 0.95;
  const T_BOX = T_LAND + (BOX_X - LAND_X) / SPEED;
  const T_HOP = T_LAND + (1.62 - LAND_X) / SPEED;
  const T_FILE = T_HOP + 0.62;
  const CARD_REST = [-1.2, BELT_Y, BELT_Z + 0.03];
  const ORIGIN = [0, 0, 0];
  const BARS = [0.42, 0.68, 0.92, 1.22];
  const slot = (k) => [2.62 + 0.02 * k, -1.18 + 0.52 * k, TOP + 0.3 * k];
  const ride = (age) => LAND_X + SPEED * (age - T_LAND);

  function drawBelt(t) {
    const [ax, ay, , h, ox, oy] = PARTS.sprites.ribs;
    const a = [BELT_FROM + 0.02, BELT_Y, BELT_Z + 0.025];
    const [X, Y] = project(a), [X1, Y1] = project([a[0] + PITCH, a[1], a[2]]);
    const dx = X1 - X, dy = Y1 - Y, shift = mod(t * SPEED, PITCH) / PITCH;
    for (let i = 0; i < 18; i++) {              // one slice per rib, sinking away at both ends
      const x = a[0] + (i + shift) * PITCH;
      const alpha = smooth(clamp(Math.min(x - (BELT_FROM + 0.24), BELT_TO - 0.24 - x) / 0.18));
      if (!alpha) continue;
      const left = X + ox + Math.max(0, i * dx - ox - dx / 2);
      const cut = left - (X + ox);
      ctx.globalAlpha = alpha;
      ctx.setTransform(unit, 0, 0, unit, (left + shift * dx - VIEW.x) * unit, (Y + oy + shift * dy - VIEW.y) * unit);
      ctx.drawImage(atlas, (ax + cut) * density, ay * density, dx * density, h * density, 0, 0, dx, h);
    }
  }

  function drawCard(age) {
    let p, turn = 0, size = 1, sx = 1, sy = 1, onBelt = 0, onPile = 0;
    if (age < T_LAND) {                         // pops off the button and hops to the belt
      const u = seg(age, 0.06, T_LAND), v = ease(u), arc = 4 * u * (1 - u);
      const a = onWindow(-1.06, -0.5, -0.95);
      p = [mix(a[0], LAND_X, v), mix(a[1], BELT_Y, v) - 0.25 * arc, mix(a[2], BELT_Z + 0.03, v) + 0.85 * arc];
      size = clamp(back(seg(age, 0.04, 0.42)));
      turn = -14 * DEG * sin(PI * u); sy = cos(16 * DEG * sin(PI * u));
      onBelt = smooth(seg(u, 0.55, 1));
      if (onBelt) put("card_shade", [p[0], BELT_Y, BELT_Z + 0.03], { from: CARD_REST, alpha: onBelt });
      onBelt = 0;
    } else if (age < T_HOP) {                   // rides through the machine
      const q = age - T_LAND, squash = exp(-7 * q) * sin(16 * q) * 0.12;
      p = [ride(age), BELT_Y, BELT_Z + 0.03]; sx = 1 + squash; sy = 1 - squash; onBelt = 1;
      size = mix(1, 0.9, smooth(clamp((0.55 - Math.abs(age - T_BOX)) / 0.2)));
    } else if (age < T_FILE) {                  // hops into the pipeline
      const u = seg(age, T_HOP, T_FILE), v = ease(u), arc = 4 * u * (1 - u), to = slot(0);
      p = [mix(1.62, to[0], v), mix(BELT_Y, to[1], v) - 0.06 * arc, mix(BELT_Z + 0.03, to[2], v) + 0.55 * arc];
      turn = 9 * DEG * sin(PI * u);
      put("card_shade", [mix(1.62, 1.8, v), BELT_Y, BELT_Z + 0.03], { from: CARD_REST, alpha: 1 - smooth(seg(u, 0, 0.4)) });
      put("pile_shade", to, { alpha: smooth(seg(u, 0.7, 1)) });
    } else {                                    // shuffles back as newer ones land
      const q = age - T_FILE, k = floor(q / LOOP), f = q / LOOP - k;
      const row = k + smooth(seg(f, 1 - 0.95 / LOOP, 1 - 0.3 / LOOP));
      p = slot(row); onPile = 1 - clamp(row);
      p[2] -= exp(-6 * q) * sin(14 * q) * 0.1;
      size = 1 - smooth(clamp(row - 2));
    }
    if (size <= 0.004) return;
    if (onBelt) put("card_shade", p, { from: CARD_REST });
    if (onPile) put("pile_shade", slot(0), { alpha: onPile });
    put("card", p, { from: CARD_REST, sx: size * sx, sy: size * sy, turn });

    const stamp = age > T_BOX ? clamp(back(seg(age, T_BOX + 0.62, T_BOX + 0.95), 2.4), 0, 1.3) : 0;
    if (stamp) {
      const dx = (CARD_W / 2 - 0.06) * size, dz = (CARD_H - 0.04) * size;
      put("badge", [p[0] + dx * cos(turn) + dz * sin(turn), p[1] - 0.09, p[2] - dx * sin(turn) + dz * cos(turn)],
        { from: [CARD_REST[0] + 0.43, BELT_Y - 0.09, BELT_Z + 0.67], sx: size * stamp, sy: size * stamp, turn });
    }
  }

  function draw(t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const wave = (TURN * t) / LOOP, filed = mod(T_FILE, LOOP), busy = mod(T_BOX, LOOP);

    put("floor", ORIGIN); put("set", ORIGIN);

    // the page: button dips on the click, chart ticks up when a lead is filed
    const click = pulse(t, 0, 0.22), press = 1 - 0.035 * click;
    put("cta", onWindow(-1.06, -0.16 + 0.11 * click, -0.68), { sx: press, sy: press });
    BARS.forEach((_, i) => put(`bar${i}`, onWindow(0.56 + i * 0.305, -0.25, -0.86), { sy: 1 + 0.13 * pulse(t, mod(filed + 0.1 * i, LOOP), 0.45) }));

    // belt, then every lead from oldest to newest
    drawBelt(t);
    put("box_shade", [BOX_X, BELT_Y, TOP]);
    for (let j = 5; j >= 0; j--) drawCard(mod(t, LOOP) + j * LOOP);

    // the machine swallows, whirs and lights up
    const eat = pulse(t, busy - 0.45, 0.3), work = pulse(t, busy, 0.75), spit = pulse(t, busy + 0.45, 0.3);
    const bw = 1 + 0.05 * eat - 0.035 * work + 0.05 * spit, bh = 1 - 0.045 * eat + 0.05 * work - 0.04 * spit;
    const inBox = (x, y, z) => [BOX_X + x * bw, BELT_Y + y, TOP + z * bh], scale = { sx: bw, sy: bh };
    put("box", [BOX_X, BELT_Y, TOP], scale);
    const local = mod(t - busy + LOOP / 2, LOOP), laps = floor((t - busy + LOOP / 2) / LOOP);
    const teeth = 3 * mix(t / LOOP, smooth(seg(local, 1.1, 2.9)) + laps, 0.75);
    putCog(inBox(0, BOX_FRONT - 0.13, 1.05), teeth, scale);
    const on = smooth(seg(local, 1.6, 1.85)) * (1 - smooth(seg(local, 3.1, 3.4)));
    const knob = inBox(mix(-0.165, 0.165, on), BOX_FRONT - 0.12, 0.37);
    put("knob_off", knob, { ...scale }); put("knob_on", knob, { ...scale, alpha: on });
    const glow = 1 + 0.22 * work;
    put("bulb", inBox(0, 0, BOX_H), { sx: glow, sy: glow });

    // cursor: drifts off, comes back, clicks
    const away = smooth(seg(mod(t, LOOP), 0.3, 1.5)) * (1 - smooth(seg(mod(t, LOOP), 2.6, 3.8)));
    const tip = [mix(-0.82, -0.12, away), mix(-0.66, -0.8, away) + 0.2 * click, mix(-0.62, 0.12, away)];
    const rest = onWindow(-0.82, -0.66, -0.62), at = onWindow(...tip);
    put("pointer_shade", at, { from: rest, alpha: 1 - 0.25 * away });
    put("pointer", at, { from: rest, turn: 8 * DEG * away });

    // floating bits
    const cz = 3.35 + 0.07 * sin(wave), nod = 3 * DEG * sin(wave + 1);
    put("chat", [2.25, 0.55, cz], { turn: nod });
    for (let i = -1; i < 2; i++) {
      const z = 0.02 + 0.09 * pulse(t, mod(filed - 0.34 + 0.16 * i, LOOP), 0.3), x = 0.3 * i;
      const lx = x * cos(nod) + z * sin(nod), lz = z * cos(nod) - x * sin(nod);
      put("dot", [2.25 + lx * 0.985 - 0.0295, 0.55 - lx * 0.1736 - 0.1674, cz + lz]);
    }
    put("code", [-2.35, 0.2, 4.72 + 0.08 * sin(wave + 2.2)], { turn: 4 * DEG * sin(wave + 3), sx: cos((16 + 5 * sin(wave)) * DEG) / cos(16 * DEG) });
  }

  // ── Fit, load, run ───────────────────────────────────────────────────────
  function fit() {
    const box = canvas.getBoundingClientRect();
    if (!box.width) return;
    const sharp = Math.min((canvas.offsetWidth * devicePixelRatio) / VIEW.w, 2.2);
    const w = Math.round(VIEW.w * sharp), h = Math.round(VIEW.h * sharp);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w; canvas.height = h;
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    }
    unit = w / VIEW.w;
    if (atlas && !raf) draw(still);
  }

  const load = (src) => new Promise((done, fail) => {
    const img = new Image(); img.onload = () => done(img); img.onerror = fail; img.src = src;
  });

  // Start on the click, or hold a good-looking moment for people who prefer less motion
  let raf = 0, begun = 0, seen = true, still = 2.75;
  const tick = (now) => { raf = requestAnimationFrame(tick); draw((now - begun) / 1000); };
  function run() {
    const go = atlas && seen && !document.hidden && !calm.matches;
    if (go && !raf) { begun = performance.now() - still * 1000; raf = requestAnimationFrame(tick); }
    if (!go && raf) { cancelAnimationFrame(raf); raf = 0; still = mod((performance.now() - begun) / 1000, LOOP * 60); }
    if (atlas && calm.matches) draw(2.75);
  }

  async function start() {
    fit();
    const big = matchMedia("(min-resolution: 1.5dppx), (min-width: 2200px)").matches ? "@2x" : "";   // same test as the preload tags in index.html
    const img = await load(`/contact/assets/machine${big}.avif`).catch(() => load(`/contact/assets/machine${big}.webp`));
    await img.decode?.().catch(() => {});
    atlas = img; density = big ? 2 : 1;
    if (!calm.matches) still = 3.86;            // a breath before the first click
    fit(); draw(still); canvas.classList.add("is-ready"); run();
  }

  new ResizeObserver(fit).observe(canvas);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(canvas);
  document.addEventListener("visibilitychange", run);
  calm.addEventListener("change", run);
  narrow.addEventListener("change", fit);
  start();
})();
