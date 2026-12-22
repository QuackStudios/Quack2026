/* Remembers the campaign that brought a visitor here, for this browser session only. The contact form sends it. */
(() => {
  const KEY = "quack-utm";
  const query = new URLSearchParams(location.search);
  const utm = {};
  for (const key of ["utm_source", "utm_medium", "utm_campaign"]) {
    const value = query.get(key)?.trim().slice(0, 120);
    if (value) utm[key] = value;
  }
  let saved = null;
  try {
    saved = JSON.parse(sessionStorage.getItem(KEY));
    if (!saved && Object.keys(utm).length) sessionStorage.setItem(KEY, JSON.stringify(utm));
  } catch { /* Storage can be blocked. This page's own values still work. */ }
  window.quackAttribution = () => saved ?? utm;
})();
