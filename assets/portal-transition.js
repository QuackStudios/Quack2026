// Increase this to make one full turn take more scroll distance.
const rotationScrollScreens = 3.6;
const turnStart = 2.32;
const revealStart = turnStart + rotationScrollScreens;

// Scroll distances in viewport heights. The last viewport is the section reveal.
export const portalTiming = {
  expanded: 1.05,
  join: 1.25,
  spin: 2.20,
  turn: turnStart,
  reveal: revealStart,
  end: revealStart + 1,
};

const clamp = (value) => Math.max(0, Math.min(1, value));
const mix = (start, end, amount) => start + (end - start) * amount;
const ease = (value) => value * value * (3 - 2 * value);
const phase = (position, start, end) => ease(clamp((position - start) / (end - start)));
const fullTurn = Math.PI * 2;

export function mountPortalTransition({ viewport, slot, primary, backdrop, companions, startScale }) {
  const links = [primary.querySelector("[data-portal-first]"), ...companions];
  const spacing = fullTurn / links.length;
  let geometry;
  let companionsVisible = false;
  let lastProgress = 0;
  let focusFrame = 0;

  function repaintOnFocus(event) {
    if (!links.includes(event.target) || focusFrame) return;
    focusFrame = requestAnimationFrame(() => {
      focusFrame = 0;
      paint(lastProgress);
    });
  }

  slot.addEventListener("focusin", repaintOnFocus);
  slot.addEventListener("focusout", repaintOnFocus);

  function measure() {
    const width = viewport.clientWidth;
    const height = viewport.clientHeight;
    const gutter = parseFloat(getComputedStyle(primary).left);
    const expandedWidth = width - 2 * gutter;
    const expandedHeight = height - 2 * gutter;
    const cardWidth = Math.min(390, width * 0.20, height * 0.28);
    const cardHeight = cardWidth * 1.43;
    const depth = Math.min(width * 0.31, height * 0.52, 460);
    geometry = {
      depth,
      radius: Math.min(width * 0.38, depth * 1.22),
      rearLift: height * 0.055,
      expandedY: gutter - slot.offsetTop,
      centerY: height * 0.52 - slot.offsetTop,
      expandedWidth,
      expandedHeight,
      cardWidth,
      cardHeight,
      startScale: startScale(expandedWidth),
    };
    viewport.style.setProperty("--portal-perspective", `${Math.max(1100, depth * 2.9)}px`);
    viewport.style.setProperty("--portal-card-width", `${cardWidth}px`);
    viewport.style.setProperty("--portal-card-height", `${cardHeight}px`);
  }

  function paint(progress) {
    lastProgress = progress;
    const { expanded, join, spin, turn, reveal, end } = portalTiming;
    const position = progress * end;
    const { depth, radius, rearLift, expandedY, centerY, expandedWidth, expandedHeight,
      cardWidth, cardHeight, startScale } = geometry;
    const linksActive = position >= spin && position < reveal;
    for (const link of links) link.toggleAttribute("inert", !linksActive);
    const focused = linksActive ? links.indexOf(slot.querySelector("[data-portal-card]:focus-visible")) : -1;
    const rotation = phase(position, turn, reveal);
    // Bring the focused link forward so keys reach cards on either side of the ring.
    const angle = focused >= 0 ? -spacing * focused : -fullTurn * rotation;
    const arrival = phase(position, join, spin);
    const departure = phase(position, reveal, end);
    const cardOpacity = 1 - phase(position, reveal, reveal + 0.82);
    const primaryWidth = mix(expandedWidth, cardWidth, arrival);
    const primaryHeight = mix(expandedHeight, cardHeight, arrival);
    const primaryX = (expandedWidth - primaryWidth) / 2;

    backdrop.style.opacity = phase(position, join, join + 0.65);
    primary.style.setProperty("--portal-primary-width", `${primaryWidth}px`);
    primary.style.setProperty("--portal-primary-height", `${primaryHeight}px`);
    primary.style.setProperty("--portal-arrival", arrival);
    const swap = phase(position, spin - 0.32, spin - 0.04);
    primary.style.setProperty("--portal-card-reveal", swap);
    primary.toggleAttribute("data-portal-card-ready", swap === 1);

    if (position < spin) primary.style.removeProperty("--portal-card-back");
    if (position <= join) {
      const expansion = Math.sin(clamp(position / expanded) * Math.PI / 2);
      const scale = mix(startScale, 1, expansion);
      // The site's expansion scales from the top edge of the mounted portal.
      place(primary, 0, expandedY * expansion - (1 - scale) * expandedHeight / 2, 0, 0, 0, scale, 1);
    } else if (position < spin) {
      const tilt = Math.sin(Math.PI * arrival);
      const y = mix(expandedY + expandedHeight / 2, centerY, arrival) - primaryHeight / 2;
      place(primary, primaryX, y, depth * arrival, -18 * tilt, -14 * tilt, 1, 1);
    } else {
      placeInRing(primary, angle, cardOpacity, primaryX, centerY - primaryHeight / 2);
    }

    const opacity = phase(position, join + 0.24, spin) * cardOpacity;
    if (opacity > 0) {
      companions.forEach((card, index) => {
        const offset = (index + 1) * spacing;
        placeInRing(card, angle + offset, opacity, 0, centerY);
      });
    } else if (companionsVisible) {
      for (const card of companions) card.style.opacity = "0";
    }
    companionsVisible = opacity > 0;

    function placeInRing(card, theta, opacity, x, y) {
      const facing = Math.cos(theta);
      place(card, x + Math.sin(theta) * radius, y - (1 - facing) * rearLift / 2 + 54 * departure,
        facing * depth * (1 - departure), theta * 180 / Math.PI, 0, 1, opacity);
      card.style.setProperty("--portal-brightness", 0.68 + 0.32 * Math.max(0, facing));
      card.style.setProperty("--portal-card-back", ease(clamp(-facing * 3)));
    }
  }

  function destroy() {
    slot.removeEventListener("focusin", repaintOnFocus);
    slot.removeEventListener("focusout", repaintOnFocus);
    cancelAnimationFrame(focusFrame);
    for (const link of links) link.inert = true;
    for (const card of [primary, ...companions]) {
      for (const name of ["transform", "opacity", "--portal-brightness", "--portal-card-back"]) {
        card.style.removeProperty(name);
      }
    }
    viewport.style.removeProperty("--portal-perspective");
    viewport.style.removeProperty("--portal-card-width");
    viewport.style.removeProperty("--portal-card-height");
    primary.style.removeProperty("--portal-primary-width");
    primary.style.removeProperty("--portal-primary-height");
    primary.style.removeProperty("--portal-arrival");
    primary.style.removeProperty("--portal-card-reveal");
    primary.removeAttribute("data-portal-card-ready");
    backdrop.style.removeProperty("opacity");
  }

  return { measure, paint, destroy };
}

function place(card, x, y, z, yaw, roll, scale, opacity) {
  card.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateY(${yaw}deg) rotateZ(${roll}deg) scale(${scale})`;
  card.style.opacity = opacity;
}
