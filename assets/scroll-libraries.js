let scrollLibraries;

function loadScript(path) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = new URL(path, import.meta.url).href;
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
}

export function loadScrollLibraries() {
  scrollLibraries ??= Promise.all([
    loadScript("../vendor/gsap.min.js"),
    loadScript("../vendor/ScrollTrigger.min.js"),
  ]).then(() => {
    const { gsap, ScrollTrigger } = window;
    gsap.registerPlugin(ScrollTrigger);
    return { gsap, ScrollTrigger };
  });
  return scrollLibraries;
}
