"use strict";

const story = document.querySelector(".service-story");
const camera = story.querySelector(".world-camera");
const rig = story.querySelector(".world-rig");
const steps = [...story.querySelectorAll("[data-scene]")];
const nav = [...story.querySelectorAll("[data-chapter]")];
const objects = [...story.querySelectorAll("[data-object]")];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = matchMedia("(hover: hover) and (pointer: fine)");

const clamp = (value) => Math.max(0, Math.min(1, value));
const mix = (from, to, amount) => from + (to - from) * amount;
const ease = (amount) => amount * amount * (3 - 2 * amount);

// Positions are fractions of the camera width. Angles describe the three local axes.
const pose = (x, y, z, pitch, yaw, roll, scale = 1, opacity = 1) =>
  ({ x, y, z, pitch, yaw, roll, scale, opacity });

const layout = {
  intro: {
    identity: pose(.18, -.03, .15, -13, -26, 11, 1.06),
    website: pose(-.13, -.09, -.12, 14, -33, -14, 1.08),
    copy: pose(.06, .20, -.10, 23, -15, -15, .95),
    signal: pose(.28, -.17, -.20, -8, 20, 14, .80, .76),
    flow: pose(-.22, .15, -.20, 37, -30, -15, .71, .72),
  },
  build: {
    website: pose(.00, .015, .07, 6, -13, -6, 1.21),
    identity: pose(-.22, -.17, -.12, -9, 24, -15, .86),
    copy: pose(.22, .15, .11, 11, -16, 11, .89),
    search: pose(.24, -.20, -.20, 23, -39, 19, .73, .49),
  },
  attract: {
    search: pose(-.11, -.09, .11, 3, 10, -8, 1.15),
    website: pose(.19, .12, -.03, 21, -28, 12, 1.02),
    signal: pose(.20, -.20, -.05, -11, -11, 11, .89),
    copy: pose(-.26, .19, -.19, 32, 24, -19, .71, .52),
  },
  convert: {
    flow: pose(-.16, -.09, .05, -13, 19, -10, 1.05),
    portal: pose(.12, .13, .15, 11, -15, 8, 1.12),
    search: pose(-.24, .12, -.24, 21, 33, 17, .73, .65),
    care: pose(.25, -.18, -.18, 19, -22, 14, .85, .58),
  },
  care: {
    care: pose(-.13, -.09, .12, -5, 14, -9, 1.15),
    portal: pose(.17, .11, -.06, 14, -14, 12, 1.04),
    flow: pose(-.21, .19, -.24, 35, 29, -23, .79, .58),
    signal: pose(.21, -.16, -.24, 20, -19, 18, .72, .62),
  },
  close: {
    care: pose(.03, .035, .12, 30, -27, -24, 1.12),
    portal: pose(.13, -.10, .02, 30, -26, -24, 1.13),
    flow: pose(.23, -.15, -.10, 30, -27, -24, .92),
    identity: pose(-.20, .21, -.22, 37, 24, -15, .69, .58),
  },
};

const flights = {
  identity: { x: -.09, y: -.18, z: -.20 },
  website: { x: .08, y: .09, z: .10 },
  copy: { x: .13, y: .13, z: -.10 },
  search: { x: -.14, y: -.14, z: .04 },
  signal: { x: .13, y: -.09, z: -.15 },
  flow: { x: -.11, y: .16, z: -.10 },
  portal: { x: .13, y: .09, z: .16 },
  care: { x: .11, y: -.13, z: -.19 },
};

const cameras = [
  { x: .02, y: 0, pitch: 0, yaw: 0, scale: .98 },
  { x: 0, y: -.035, pitch: -6, yaw: 4, scale: .97 },
  { x: -.025, y: -.015, pitch: 8, yaw: -8, scale: 1.03 },
  { x: -.02, y: .02, pitch: 0, yaw: -4, scale: 1 },
  { x: .015, y: -.025, pitch: -8, yaw: 10, scale: .99 },
  { x: 0, y: 0, pitch: 7, yaw: -7, scale: .93 },
];

let measurements = [];
let cameraWidth = 0;
let frame = 0;
let position = scrollY;
let time = 0;
let introStart = 0;
let introPlayed = false;
let activeChapter = null;
const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };

function measure() {
  const height = innerHeight;
  cameraWidth = camera.clientWidth;
  measurements = steps.map((step) => {
    const rect = step.getBoundingClientRect();
    const top = rect.top + scrollY;
    return { top, center: top + rect.height / 2 - height * .47 };
  });
  schedule();
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(paint);
}

function paint(now) {
  frame = 0;
  if (!measurements.length) return;
  const target = scrollY;
  const threshold = target + innerHeight * .42;
  let chapter = "";
  for (const [index, step] of steps.entries()) {
    if (measurements[index].top <= threshold) chapter = step.id;
  }
  if (chapter !== activeChapter) {
    for (const link of nav) {
      if (link.dataset.chapter === chapter) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
    activeChapter = chapter;
  }
  if (reduced.matches || !cameraWidth) return;

  const response = 1 - Math.exp(-Math.min(now - time || 16, 64) / 88);
  time = now;
  position = Math.abs(target - position) < .25 ? target : mix(position, target, response);
  pointer.x = mix(pointer.x, pointer.targetX, response);
  pointer.y = mix(pointer.y, pointer.targetY, response);

  let index = measurements.findIndex((point) => point.center > position) - 1;
  if (index === -2) index = measurements.length - 2;
  index = Math.max(0, index);
  const a = measurements[index].center;
  const b = measurements[index + 1].center;
  const progress = clamp((position - a) / (b - a));
  const blend = ease(clamp((progress - .10) / .80));
  const orbit = Math.sin(Math.PI * blend);
  const from = layout[steps[index].dataset.scene];
  const to = layout[steps[index + 1].dataset.scene];
  const compact = cameraWidth < 570;
  const entry = introStart ? 1 - ease(clamp((now - introStart) / 1160)) : 0;
  const view = cameras[index];
  const nextView = cameras[index + 1];
  const panX = mix(view.x, nextView.x, blend) * cameraWidth;
  const panY = mix(view.y, nextView.y, blend) * cameraWidth;
  const cameraPitch = mix(view.pitch, nextView.pitch, blend) + pointer.y * 6 - orbit * 7;
  const cameraYaw = mix(view.yaw, nextView.yaw, blend) + pointer.x * 8 + orbit * 9;
  const zoom = mix(view.scale, nextView.scale, blend);

  rig.style.transform = `translate3d(${panX}px, ${panY}px, 0)
    rotateX(${cameraPitch}deg) rotateY(${cameraYaw}deg) scale(${zoom})`;
  rig.style.setProperty("--workflow-progress", index === 3 ? 1 : index === 2 ? blend : 0);

  for (const [objectIndex, object] of objects.entries()) {
    const name = object.dataset.object;
    const direction = objectIndex % 2 ? 1 : -1;
    const hidden = pose(direction * .50, direction * -.25, -.43, 38, direction * 73, direction * 26, .65, 0);
    const start = from[name] ?? hidden;
    const end = to[name] ?? hidden;
    const flight = flights[name];
    const opacity = mix(start.opacity, end.opacity, blend);
    const x = mix(start.x, end.x, blend) + orbit * flight.x + direction * entry * .12;
    const y = mix(start.y, end.y, blend) + orbit * flight.y + entry * (.10 + objectIndex * .014);
    const z = mix(start.z, end.z, blend) + orbit * flight.z - entry * .22;
    const pitch = mix(start.pitch, end.pitch, blend) + orbit * 17 + entry * 22;
    const yaw = mix(start.yaw, end.yaw, blend) + direction * (orbit * 54 + entry * 36);
    const roll = mix(start.roll, end.roll, blend) + direction * orbit * 15;
    const scale = mix(start.scale, end.scale, blend) * (compact ? .9 : 1);
    object.style.visibility = opacity > .015 ? "visible" : "hidden";
    object.style.opacity = opacity * (1 - entry * .17);
    object.style.transform = `translate3d(${x * cameraWidth}px, ${y * cameraWidth}px, ${z * cameraWidth}px)
      rotateX(${pitch}deg) rotateY(${yaw}deg) rotateZ(${roll}deg) scale(${scale})`;
  }

  if (entry || position !== target || Math.abs(pointer.targetX - pointer.x) + Math.abs(pointer.targetY - pointer.y) > .005) schedule();
}

function syncMotion() {
  story.classList.toggle("has-motion", !reduced.matches);
  position = scrollY;
  time = 0;
  if (!introPlayed && !reduced.matches && scrollY < 10 && !location.hash) {
    introStart = performance.now();
    introPlayed = true;
  } else {
    introStart = 0;
  }
  measure();
}

story.addEventListener("pointermove", (event) => {
  if (!finePointer.matches || reduced.matches || event.pointerType !== "mouse") return;
  const box = camera.getBoundingClientRect();
  pointer.targetX = clamp((event.clientX - box.left) / box.width) - .5;
  pointer.targetY = .5 - clamp((event.clientY - box.top) / box.height);
  schedule();
});

story.addEventListener("pointerleave", () => {
  pointer.targetX = 0;
  pointer.targetY = 0;
  schedule();
});

window.addEventListener("scroll", schedule, { passive: true });
window.addEventListener("resize", measure);
window.addEventListener("pageshow", () => {
  position = scrollY;
  measure();
});
window.addEventListener("hashchange", () => {
  position = scrollY;
  introStart = 0;
  schedule();
});
reduced.addEventListener("change", syncMotion);
const observer = new ResizeObserver(measure);
observer.observe(story);
syncMotion();
