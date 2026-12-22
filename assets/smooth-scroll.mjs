export const desktopScrollQuery = "(min-width: 1000px) and (min-height: 620px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
export const nativeScroll = new URLSearchParams(location.search).get("scroll") === "native";
export const scrollKeys = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);

export function mountSmoothScroll(gsap, ScrollTrigger, { corporate, virtualScroll } = {}) {
  let controller;
  let active = true;
  const tick = time => controller.raf(time * 1000);

  function yieldToKeyboard(event) {
    if ((!corporate || !event.defaultPrevented) && controller.isScrolling === "smooth" && scrollKeys.has(event.key)) {
      controller.reset();
    }
  }

  if (!nativeScroll) {
    import("../vendor/lenis.mjs").then(({ default: Lenis }) => {
      if (!active) return;
      controller = new Lenis({
        autoRaf: false,
        syncTouch: false,
        anchors: corporate ? false : { immediate: true },
        lerp: corporate ? 0.145 : 0.18,
        virtualScroll,
      });
      controller.on("scroll", ScrollTrigger.update);
      gsap.ticker.lagSmoothing(0);
      gsap.ticker.add(tick);
      window.addEventListener("keydown", yieldToKeyboard);
    }).catch(error => console.warn("Native scrolling remains active.", error));
  }

  return {
    get controller() { return controller; },
    destroy() {
      active = false;
      if (!controller) return;
      window.removeEventListener("keydown", yieldToKeyboard);
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      controller.destroy();
      controller = undefined;
    },
  };
}
