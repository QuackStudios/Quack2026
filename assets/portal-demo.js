import { fixtures as D } from "./portal-demo-fixtures.js";

const host = document.querySelector(".portal-demo");
const shadow = host.attachShadow({ mode: "open" });
const styles = document.createElement("link");
styles.rel = "stylesheet";
styles.href = new URL("./portal-demo.css", import.meta.url);
const root = document.createElement("div");
root.className = "app";
shadow.append(styles, root);
styles.addEventListener(
  "load",
  () => {
    host.dataset.ready = "";
  },
  { once: true },
);
const icons = {
  home: '<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-7h6v7"/>',
  chart: '<path d="M3 3v18h18M7 16l4-5 4 3 6-8"/>',
  inbox:
    '<rect x="3" y="4" width="18" height="15" rx="3"/><path d="m3 12 5 0 2 3h4l2-3h5"/>',
  zap: '<path d="m13 2-9 12h7l-1 8 10-12h-7z"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  file: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7"/>',
  brief:
    '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 13h18"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  settings:
    '<circle cx="12" cy="12" r="3"/><path d="m9 3 6 0 1 3 3 1 2 5-2 5-3 1-1 3H9l-1-3-3-1-2-5 2-5 3-1z"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  bell: '<path d="M5 17h14l-2-4V8a5 5 0 0 0-10 0v5zM10 21h4"/>',
  person: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  globe:
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 7 9-7"/>',
  percent:
    '<path d="M5 19 19 5"/><circle cx="7" cy="7" r="3"/><circle cx="17" cy="17" r="3"/>',
  filter: '<path d="M3 4h18l-7 9v6l-4 2v-8z"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  spark:
    '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/>',
  shield: '<path d="m12 3 8 3v6c0 5-4 8-8 10-4-2-8-5-8-10V6zM8 12l3 3 5-6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
  activity: '<path d="M2 12h5l3-7 4 14 3-7h5"/>',
};
const I = (x) =>
  `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[x] || icons.grid}</svg>`;
const logo =
  '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><path fill="#121318" fill-rule="evenodd" d="M4 27h8c5 0 8-3 8-7a9 9 0 0 1 17-3l8 3-8 3v4c0 8-6 13-14 13h-6C9 40 4 35 4 29zm26-10a1.35 1.35 0 1 0 0 2.7 1.35 1.35 0 0 0 0-2.7"/></svg>';
const pages = [
  ["Overview", "home"],
  ["Website Analytics", "chart"],
  ["Enquiries", "inbox"],
  ["Action Centre", "zap"],
  ["CRM", "layers"],
  ["Approved Reports", "file"],
  ["Projects & Requests", "brief"],
  ["My Services", "grid"],
  ["Settings & Integrations", "settings"],
];
const slug = (x) => x.toLowerCase().replace(/ & /g, "-").replace(/ /g, "-");
const state = {
  page: "Overview",
  period: 30,
  metric: "sessions",
  tab: "Overview",
  q: "",
  qualification: "All qualifications",
  status: "All statuses",
  service: "All services",
  source: "All sources",
  sort: "Newest first",
  p: 1,
};
const numberFormat = new Intl.NumberFormat("en-AU");
const dateFormat = new Intl.DateTimeFormat("en-AU", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const n = (x) => numberFormat.format(x),
  money = (x) => "$" + n(x),
  pct = (a, b) => (b ? ((a / b) * 100).toFixed(2) + "%" : "0.00%"),
  date = (x) => dateFormat.format(new Date(x + "T00:00:00Z")),
  short = (x) => date(x).replace(" 2026", ""),
  esc = (x) =>
    String(x ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
const pill = (t, c = "") => `<span class="pill ${c}">${esc(t)}</span>`,
  statusPill = (t) =>
    pill(
      t,
      /qualified|approved|connected|registered|active|completed|resolved|won/i.test(
        t,
      ) && !/not qualified|disconnected/i.test(t)
        ? "green"
        : /needs|awaiting|negotiation/i.test(t)
          ? "amber"
          : /not qualified|disconnected/i.test(t)
            ? ""
            : "blue",
    );
const unavailable = (action) =>
  [
    "export",
    "save-rules",
    "workspace",
    "nav:Settings & Integrations:manage",
  ].includes(action) ||
  /^(service|upgrade|integration):/.test(action) ||
  (/^request:/.test(action) && action !== "request:new");
const btn = (label, action, icon = "", cls = "") =>
  `<button type="button" class="${cls}${unavailable(action) ? " demo-disabled" : ""}" ${unavailable(action) ? 'disabled title="Unavailable in the public demo"' : `data-action="${action}"`}${!label ? ` aria-label="${esc(action)}"` : ""}>${icon ? I(icon) : ""}${esc(label)}</button>`;
const box = (icon, green = false) =>
  `<span class="icon-box${green ? " green" : ""}">${I(icon)}</span>`;
const heading = (title, sub = "", right = "") =>
  `<div class="heading"><div><h1>${title}</h1><p>${sub}</p></div>${right}</div>`;
const panel = (title, sub, body, opts = {}) =>
  `<section class="panel ${opts.cls || ""}"><div class="panel-title"><div class="row">${opts.icon ? box(opts.icon) : ""}<div><h2>${title}</h2>${sub ? `<small>${sub}</small>` : ""}</div></div>${opts.right || ""}</div>${body}</section>`;
const opt = (values, val) =>
  values
    .map(
      ([v, l]) =>
        `<option value="${esc(v)}" ${String(v) === String(val) ? "selected" : ""}>${esc(l)}</option>`,
    )
    .join("");
const select = (key, values, val, aria) =>
  `<select data-field="${key}" aria-label="${aria}">${opt(values, val)}</select>`;
const days = () => D.daily.slice(-state.period),
  previous = () => D.daily.slice(-state.period * 2, -state.period),
  sum = (a, k) => a.reduce((s, d) => s + d[k], 0),
  periodLabel = () => `${short(days()[0].date)} – ${date(days().at(-1).date)}`;
const stats = () =>
  Object.fromEntries(Object.keys(D.totals).map((k) => [k, sum(days(), k)]));
function delta(current, previousValue, points = false) {
  if (!points && !previousValue) return "";
  const change = points
    ? current - previousValue
    : (current / previousValue - 1) * 100;
  const sign = change > 0 ? "+" : change < 0 ? "−" : "";
  return `<span class="delta ${change > 0 ? "positive" : ""}">${sign}${Math.abs(change).toFixed(points ? 2 : 1)}${points ? " pp" : "%"}</span>`;
}
const spark = (id, i) => {
  const a = days().map((d) =>
      i === 3
        ? (d.enquiries / d.sessions) * 100
        : d[["sessions", "enquiries", "qualified"][i]],
    ),
    lo = Math.min(...a),
    hi = Math.max(...a),
    p = a
      .map(
        (v, j) =>
          `${j ? "L" : "M"}${(1 + (j * 84) / Math.max(1, a.length - 1)).toFixed(1)} ${(29 - (26 * (v - lo)) / (hi - lo || 1)).toFixed(1)}`,
      )
      .join(" ");
  return `<svg class="spark" viewBox="0 0 86 34" aria-hidden="true"><defs><linearGradient id="sp${id}${i}" x2="0" y2="1"><stop stop-color="#6aa384" stop-opacity=".27"/><stop offset="1" stop-color="#6aa384" stop-opacity="0"/></linearGradient></defs><path d="${p} V34 H1Z" fill="url(#sp${id}${i})"/><path d="${p}" fill="none" stroke="#429267" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
};
function kpis() {
  let s = stats(),
    p = previous(),
    a = [
      ["Website sessions", "sessions", "chart"],
      ["Website enquiries", "enquiries", "mail"],
      ["Qualified enquiries", "qualified", "person"],
      ["Enquiry rate", "rate", "percent"],
    ];
  return `<div class="grid kpis">${a
    .map(([name, key, icon], i) => {
      let val = key === "rate" ? pct(s.enquiries, s.sessions) : n(s[key]);
      let old =
        key === "rate"
          ? (sum(p, "enquiries") / sum(p, "sessions")) * 100
          : sum(p, key);
      let curr = key === "rate" ? (s.enquiries / s.sessions) * 100 : s[key];
      const change = delta(curr, old, key === "rate");
      return `<section class="panel kpi">${box(icon)}<div class="kpi-main"><div class="label">${name}</div><div class="value">${val}</div><div class="kpi-bottom"><div>${change}<small>vs. prior ${state.period} days</small></div>${spark("k", i)}</div></div></section>`;
    })
    .join("")}</div>`;
}
function chart(
  key = "sessions",
  data = days(),
  prior = previous(),
  id = "main",
) {
  const chartTone = id === "crm" ? "#3977a9" : "#303846",
    areaTone = id === "crm" ? "#70a7c9" : "#8e99a9";
  const w = 900,
    h = 245,
    l = 50,
    r = 14,
    t = 13,
    b = 31;
  let vals = data.map((d) => d[key]),
    old = prior.map((d) => d[key]),
    max = Math.max(...vals, ...old, 1);
  let step =
    Math.ceil(max / 4 / (max > 300 ? 50 : max > 40 ? 10 : 1)) *
    (max > 300 ? 50 : max > 40 ? 10 : 1);
  max = step * 4;
  const x = (i) => l + (i * (w - l - r)) / Math.max(1, vals.length - 1),
    y = (v) => t + (h - t - b) * (1 - v / max);
  const path = (a) =>
    a
      .map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`)
      .join(" ");
  let p = path(vals);
  let a = vals.length - 1;
  return `<svg class="chart chart-hover" viewBox="0 0 ${w} ${h}" role="img" aria-label="${key} over the selected period" data-chart="${id}"><defs><linearGradient id="area-${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${areaTone}" stop-opacity=".32"/><stop offset="1" stop-color="${areaTone}" stop-opacity=".02"/></linearGradient></defs>${Array.from({ length: 5 }, (_, i) => `<line x1="${l}" x2="${w - r}" y1="${y(step * i)}" y2="${y(step * i)}" stroke="#e5e7eb"/><text x="${l - 9}" y="${y(step * i) + 4}" text-anchor="end" fill="#727b87" font-size="11">${n(step * i)}</text>`).join("")}<path d="${p} L${x(a)} ${h - b} L${l} ${h - b}Z" fill="url(#area-${id})"/>${old.length ? `<path d="${path(old)}" fill="none" stroke="#a2a8b3" stroke-width="1.5" stroke-dasharray="4 5"/>` : ""}<path d="${p}" fill="none" stroke="${chartTone}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${x(a)}" cy="${y(vals[a])}" r="4" stroke="white" fill="${chartTone}"/>${[
    0,
    Math.round(a * 0.2),
    Math.round(a * 0.4),
    Math.round(a * 0.6),
    Math.round(a * 0.8),
    a,
  ]
    .filter((v, i, arr) => arr.indexOf(v) === i)
    .map(
      (i) =>
        `<text x="${x(i)}" y="${h - 7}" font-size="11" fill="#727b87" text-anchor="${i === 0 ? "start" : i === a ? "end" : "middle"}">${short(data[i].date)}</text>`,
    )
    .join(
      "",
    )}<g class="tip" visibility="hidden"><line x1="0" x2="0" y1="${t}" y2="${h - b}" stroke="#9da6b1" stroke-dasharray="3 3"/><circle r="4" fill="${chartTone}" stroke="white"/><rect width="132" height="38" rx="6" fill="#fff" stroke="#dce0e6"/><text fill="#303846"><tspan class="tip-date" x="8" dy="14"></tspan><tspan class="tip-value" x="8" dy="14"></tspan></text></g></svg>`;
}
const legend =
  '<div class="legend"><span><i></i>Current period</span><span><i class="prev"></i>Previous period</span></div>';
const metricSelect = () =>
  select(
    "metric",
    [
      ["sessions", "Sessions"],
      ["enquiries", "Enquiries"],
      ["qualified", "Qualified enquiries"],
    ],
    state.metric,
    "Chart metric",
  );
const performance = () =>
  panel(
    "Website performance",
    "Compared with the preceding " + state.period + " days",
    legend +
      chart(state.metric) +
      `<details class="chart-data"><summary>View chart data</summary><div class="tablewrap" data-portal-scroll><table><thead><tr><th>Date</th><th>Current period</th><th>Previous period</th></tr></thead><tbody>${days()
        .map(
          (day, i) =>
            `<tr><td>${date(day.date)}</td><td>${n(day[state.metric])}</td><td>${n(previous()[i][state.metric])}</td></tr>`,
        )
        .join("")}</tbody></table></div></details>`,
    { icon: "chart", right: metricSelect() },
  );
const bar = (label, val, den, green = false, sub = "", tone = "") =>
  `<div class="bar-row"><div class="bar-label"><span>${label}</span><b>${n(val)} ${sub ? `<small>${sub}</small>` : ""}</b></div><div class="track"><div class="fill ${green ? "green" : ""} ${tone}" style="width:${den ? Math.max(0, Math.min(100, (val / den) * 100)) : 0}%"></div></div></div>`;
const funnel = () => {
  let s = stats();
  return panel(
    "Conversion journey",
    "From visit to qualified enquiry",
    bar("Website sessions", s.sessions, s.sessions) +
      bar(
        "Engaged sessions",
        s.engaged,
        s.sessions,
        false,
        `(${pct(s.engaged, s.sessions)})`,
      ) +
      bar(
        "Website enquiries",
        s.enquiries,
        s.sessions,
        true,
        `(${pct(s.enquiries, s.sessions)})`,
      ) +
      bar(
        "Qualified enquiries",
        s.qualified,
        s.sessions,
        true,
        `(${pct(s.qualified, s.sessions)})`,
      ) +
      `<div class="note green">${I("check")} <b>${pct(s.qualified, s.enquiries)}</b> of enquiries qualified</div>`,
    { icon: "filter", cls: "funnel" },
  );
};
const activityRows = (count = 4) =>
  D.activity
    .slice(0, count)
    .map(
      ([a, b, c, i]) =>
        `<div class="list-row">${box(i, true)}<div class="flex"><strong>${a}</strong><small>${b}</small></div><small>${c}</small></div>`,
    )
    .join("");
const periodLeads = () => D.leadRows.filter((l) => l.date >= days()[0].date);
const leadRows = (count = 4) =>
  periodLeads()
    .slice(0, count)
    .map(
      (l) =>
        `<div class="list-row"><div class="avatar">${l.name
          .split(" ")
          .map((x) => x[0])
          .join(
            "",
          )}</div><div class="flex"><strong>${l.name}</strong><small>${l.service}</small></div>${statusPill(l.qualification)}${btn("View", "lead:" + l.id, "", "link")}</div>`,
    )
    .join("");
const projectRows = (count = 3) =>
  D.projects
    .slice(0, count)
    .map(
      (p, i) =>
        `<div class="project"><div class="row"><div><h3>${p.name}</h3><small>${p.desc}</small></div>${statusPill(p.status)}</div><div class="progress"><div class="track"><div class="fill green" style="width:${p.progress}%"></div></div></div><div class="row milestone"><span>${p.next}</span><b>${p.progress}%</b></div></div>`,
    )
    .join("");
function overview() {
  return `<div class="heading"><div><div class="eyebrow">YOUR BUSINESS AT A GLANCE</div><h1>Good morning.</h1><p>Here’s how your digital presence is performing — and the growth it’s driving.</p><div class="chips">${pill("northline.example")}${pill("✓ Website live", "green")}${pill(periodLabel())}</div></div>${btn("Explore performance", "nav:Website Analytics", "arrow")}</div>${kpis()}<div class="grid two">${performance()}${funnel()}</div><div class="grid three">${panel("Recent enquiries", "Latest website submissions", leadRows(4), { icon: "inbox", right: btn("View all", "nav:Enquiries", "arrow", "link") })}${panel("Projects & requests", "Ongoing work and improvements", projectRows(2), { icon: "brief", right: btn("View all", "nav:Projects & Requests", "arrow", "link") })}${panel("Agency activity", "Recent updates across your workspace", activityRows(3), { icon: "activity" })}</div>`;
}
const statline = (a) =>
  `<div class="statline">${a.map(([k, v]) => `<div><small>${k}</small><div class="value">${v}</div></div>`).join("")}</div>`;
const alloc = (total, weights) => {
  const s = weights.reduce((a, b) => a + b, 0),
    a = weights.map((x) => Math.floor((x * total) / s));
  for (let i = 0, r = total - a.reduce((x, y) => x + y, 0); i < r; i++)
    a[i % a.length]++;
  return a;
};
function analytics() {
  let s = stats();
  let c = alloc(s.sessions, [39, 32, 19, 7, 3]),
    landing = alloc(s.sessions, [43, 26, 15, 10, 6]),
    device = alloc(s.sessions, [57, 40, 3]);
  return (
    heading(
      "Website Analytics",
      `Traffic, acquisition and landing pages for ${periodLabel()}.`,
    ) +
    kpis() +
    `<div style="margin-bottom:14px">${panel(
      "GA4 engagement",
      "Google Analytics 4 · Demo dataset · Australia/Brisbane",
      statline([
        ["Active users", n(s.users)],
        ["Engaged sessions", n(s.engaged)],
        ["Engagement rate", pct(s.engaged, s.sessions)],
        ["Key events", n(s.keyEvents)],
      ]),
    )}</div><div class="grid two">${performance()}${panel("Acquisition channels", "Website sessions", D.channels.map((k, i) => bar(k, c[i], s.sessions)).join(""))}</div><div class="grid two">${panel("Landing pages", "Top pages by website sessions", ["/", "/commercial-fit-outs", "/office-refurbishment", "/projects", "/contact"].map((k, i) => bar(k, landing[i], s.sessions)).join(""))}${panel("Devices", "Website sessions", ["Desktop", "Mobile", "Tablet"].map((k, i) => bar(k, device[i], s.sessions)).join(""))}</div>${panel(
      "Search Console",
      "Organic search visibility · Demo data",
      statline([
        ["Clicks", n(s.clicks)],
        ["Impressions", n(s.impressions)],
        ["Click-through rate", pct(s.clicks, s.impressions)],
        ["Average position", "8.4"],
      ]),
      {
        right: btn(
          "View integration",
          "nav:Settings & Integrations",
          "arrow",
          "link",
        ),
      },
    )}`
  );
}
function enquiries() {
  const a = periodLeads().filter(
    (l) =>
      (!state.q ||
        [l.name, l.company, l.service, l.id]
          .join(" ")
          .toLowerCase()
          .includes(state.q.toLowerCase())) &&
      (state.qualification === "All qualifications" ||
        l.qualification === state.qualification) &&
      (state.status === "All statuses" || l.status === state.status) &&
      (state.service === "All services" || l.service === state.service) &&
      (state.source === "All sources" || l.source === state.source),
  );
  if (state.sort === "Oldest first") a.reverse();
  const totalPages = Math.max(1, Math.ceil(a.length / 10));
  state.p = Math.min(state.p, totalPages);
  let b = a.slice((state.p - 1) * 10, state.p * 10);
  const sel = (key, label, vals) =>
    select(
      key,
      [label, ...vals].map((x) => [x, x]),
      state[key],
      label,
    );
  return (
    heading(
      "Website Enquiries",
      "Review and qualify enquiries captured from your websites.",
      btn("Export enquiries", "export", "download"),
    ) +
    panel(
      "Enquiry inbox",
      "Website submissions",
      `<div class="toolbar"><input data-field="q" value="${esc(state.q)}" placeholder="Search enquiries" aria-label="Search enquiries">${sel("qualification", "All qualifications", ["Qualified", "Needs information", "Not qualified"])}${sel("status", "All statuses", ["New", "Contacted", "In progress", "Reviewed"])}${sel("service", "All services", ["Commercial fit-out", "Office refurbishment", "Workplace design", "Project consultation"])}${sel("source", "All sources", D.channels)}${select(
        "sort",
        [
          ["Newest first", "Newest first"],
          ["Oldest first", "Oldest first"],
        ],
        state.sort,
        "Sort enquiries",
      )}</div><div class="tablewrap" data-portal-scroll><table><thead><tr><th>Contact</th><th>Service / enquiry</th><th>Source</th><th>Qualification</th><th>Status</th><th>Received</th><th></th></tr></thead><tbody>${b.map((l) => `<tr><td><strong>${l.name}</strong><small>${l.company}</small></td><td>${l.service}<small>${l.suburb}</small></td><td>${l.source}</td><td>${statusPill(l.qualification)}</td><td>${statusPill(l.status)}</td><td>${short(l.date)}<small>${l.time}</small></td><td>${btn("View", "lead:" + l.id, "arrow", "link")}</td></tr>`).join("")}</tbody></table>${b.length ? "" : '<div class="empty">No matching enquiries. Try another search or filter.</div>'}</div><div class="table-bottom"><span>${n(a.length)} enquiries · Showing ${a.length ? (state.p - 1) * 10 + 1 : 0}–${Math.min(state.p * 10, a.length)}</span><div class="row"><button data-action="prev" ${state.p === 1 ? "disabled" : ""}>Previous</button><span>Page ${state.p} of ${totalPages}</span><button data-action="next" ${state.p === totalPages ? "disabled" : ""}>Next</button></div></div>`,
    )
  );
}
function actionCentre() {
  const a = periodLeads(),
    unreviewed = a.filter((l) => l.status === "New").length,
    needs = a.filter((l) => l.qualification === "Needs information").length;
  const insights = [
    [
      "inbox",
      "Review new enquiries",
      "Action recommended",
      `${unreviewed} enquiries are marked New in the selected period. Review them and assign a clear next action.`,
      `Evidence: ${unreviewed} new enquiry records`,
      "nav:Enquiries",
      "Review enquiries",
    ],
    [
      "filter",
      "Complete missing enquiry details",
      "Action recommended",
      `${needs} enquiries need additional information. Confirm project location, scope and timing before qualification.`,
      `Evidence: ${needs} enquiries need information`,
      "nav:Enquiries",
      "Open inbox",
    ],
    [
      "chart",
      "Review acquisition performance",
      "Opportunity",
      "Compare paid and organic search traffic and enquiry sources to inform your next marketing decisions.",
      "Evidence: website analytics and enquiry attribution",
      "nav:Website Analytics",
      "View analytics",
    ],
  ];
  return (
    heading(
      "Action Centre",
      `Evidence-based priorities for ${periodLabel()}.`,
      btn("Insight settings", "nav:Settings & Integrations", "settings"),
    ) +
    `<div class="panel" style="margin-bottom:14px"><div class="row" style="justify-content:space-between"><div class="row">${box("spark")}<div><h3>Rules-based observations</h3><small>Observations use this workspace’s enquiry records and qualification settings.</small></div></div>${btn("Ask about this period", "ask", "info")}</div></div>${panel("Priorities & opportunities", "Suggested next steps based on the demo workspace", insights.map(([ic, title, tag, desc, e, action, label]) => `<div class="insight">${box(ic)}<div><div class="row"><h3>${title}</h3>${pill(tag, tag === "Opportunity" ? "blue" : "amber")}</div><p>${desc}</p><div class="evidence">${e}</div></div>${btn(label, action, "arrow")}</div>`).join(""))}`
  );
}
const stageTone = (st) =>
  ({
    "New opportunity": "blue",
    Qualified: "teal",
    "Proposal sent": "violet",
    Negotiation: "amber",
    Won: "green",
    Lost: "red",
  })[st] || "blue";
const sourceTone = (k) =>
  ({
    "Organic Search": "teal",
    "Paid Search": "blue",
    Direct: "slate",
    Referral: "violet",
    "Organic Social": "amber",
  })[k] || "slate";
function crm() {
  const tabs = `<div class="tabs" role="group" aria-label="CRM views">${["Overview", "Contacts", "Sales pipeline"].map((view) => `<button type="button" data-action="tab:${view}" class="${state.tab === view ? "active" : ""}" aria-pressed="${state.tab === view}">${view}</button>`).join("")}</div>`;
  const d = D.deals.filter((x) => x.date >= days()[0].date),
    contacts = D.contacts.filter((x) => x.date >= days()[0].date),
    won = d.filter((x) => x.stage === "Won"),
    lost = d.filter((x) => x.stage === "Lost"),
    open = d.filter((x) => !["Won", "Lost"].includes(x.stage)),
    total = (a) => a.reduce((s, x) => s + x.value, 0);
  let head =
    heading(
      "CRM",
      "Contacts, sales activity and opportunities for Northline Projects.",
      btn(
        "Manage connection",
        "nav:Settings & Integrations:manage",
        "settings",
      ),
    ) +
    `<div class="row" style="justify-content:space-between;margin-bottom:16px"><small>Demo snapshot · ${periodLabel()}</small>${tabs}</div>`;
  if (state.tab === "Contacts")
    return (
      head +
      panel(
        "Contacts",
        "Example records from the connected CRM",
        `<div class="tablewrap" data-portal-scroll><table><thead><tr><th>Contact</th><th>Company</th><th>Source</th><th>Owner</th><th>Created</th><th></th></tr></thead><tbody>${contacts
          .slice(0, 10)
          .map(
            (x) =>
              `<tr><td><strong>${x.name}</strong></td><td>${x.company}</td><td>${pill(x.source, sourceTone(x.source))}</td><td>${x.owner}</td><td>${date(x.date)}</td><td>${btn("View", "contact:" + x.id, "arrow", "link")}</td></tr>`,
          )
          .join(
            "",
          )}</tbody></table></div><div class="table-bottom">${contacts.length} demo contacts · first ${Math.min(10, contacts.length)} shown</div>`,
      )
    );
  if (state.tab === "Sales pipeline")
    return (
      head +
      panel(
        "Sales pipeline",
        "Recorded opportunity values · AUD",
        `<div class="board" data-portal-scroll tabindex="0" aria-label="Sales pipeline stages">${D.stages
          .map((st) => {
            let a = d.filter((x) => x.stage === st);
            return `<div class="column stage-${stageTone(st)}"><h3><span class="stage-label"><span class="stage-dot"></span>${st}</span>${pill(String(a.length), stageTone(st))}</h3><small class="stage-total">${money(total(a))}</small><div style="margin-top:10px">${a
              .slice(0, 4)
              .map(
                (x) =>
                  `<button class="deal" data-action="deal:${x.id}"><strong>${x.name}</strong><small>${x.contact}</small><div class="deal-value">${money(x.value)}</div></button>`,
              )
              .join("")}</div></div>`;
          })
          .join(
            "",
          )}</div><div class="note" style="margin-top:12px">${I("info")} Example snapshot · up to four opportunities per stage shown.</div>`,
      )
    );
  const k = [
    ["New contacts", n(contacts.length)],
    ["Opportunities built", n(d.length)],
    ["Open pipeline value", money(total(open))],
    ["Won / lost", `${won.length} / ${lost.length}`],
    [
      "Win rate",
      won.length + lost.length
        ? pct(won.length, won.length + lost.length)
        : "Unavailable",
    ],
    ["Won opportunity value", money(total(won))],
  ];
  const countDays = days().map((x) => ({
    date: x.date,
    contacts: contacts.filter((c) => c.date === x.date).length,
  }));
  const sources = D.channels.map((k) => [
    k,
    contacts.filter((c) => c.source === k).length,
  ]);
  return (
    head +
    `<div class="grid six">${k.map(([l, v], i) => `<div class="panel mini-stat crm-stat stage-${["blue", "violet", "teal", "slate", "green", "green"][i]}"><div class="crm-stat-label"><span class="icon-box">${I(["person", "layers", "brief", "activity", "percent", "chart"][i])}</span><small>${l}</small></div><div class="value">${i === 3 ? `<span class="won-num">${won.length}</span><span class="muted"> / </span><span class="lost-num">${lost.length}</span>` : v}</div></div>`).join("")}</div><div class="grid two">${panel("Contact acquisition", `Daily new contacts · ${state.period} days`, chart("contacts", countDays, [], "crm"))}${panel("Acquisition sources", "New contacts by CRM source", sources.map(([k, v]) => bar(k, v, contacts.length, false, "", sourceTone(k))).join(""))}</div>${panel(
      "Recent CRM activity",
      "Latest updates in the demo snapshot",
      contacts
        .slice(0, 6)
        .map(
          (x, i) =>
            `<div class="list-row"><span class="icon-box crm-activity ${i % 2 ? "created" : "updated"}">${I(i % 2 ? "person" : "layers")}</span><div class="flex"><strong>${x.name} · ${x.company}</strong><small>${i % 2 ? "Contact created" : "Contact updated"}</small></div><small>${date(x.date)} · ${x.time}</small>${btn("View", "contact:" + x.id, "arrow", "link")}</div>`,
        )
        .join(""),
    )}<p class="muted" style="font-size:12px;margin:14px 0">Opportunity totals reflect records created in the selected period. Won value is recorded deal value, not collected revenue. Win rate is based on closed opportunities.</p>`
  );
}
function reports() {
  return (
    heading(
      "Approved Reports",
      "Approved audit reports for Northline Projects.",
      btn("Refresh", "refresh", ""),
    ) +
    panel(
      "Workspace reports",
      "Review approved example audit reports",
      `<div class="tablewrap" data-portal-scroll><table><thead><tr><th>Report</th><th>Type</th><th>Overall score</th><th>Approved date</th><th>Status</th><th></th></tr></thead><tbody>${D.reports.map((r, i) => `<tr><td><strong>${r.name}</strong><small>Northline Projects</small></td><td>${r.type}</td><td><div class="row"><span class="report-score">${r.score}</span><small>/ 100</small></div></td><td>${date(r.date)}</td><td>${statusPill(r.status)}</td><td>${btn("View report", "report:" + i, "arrow")}</td></tr>`).join("")}</tbody></table></div><div class="note" style="margin-top:16px">${I("info")} Demo report scores are illustrative, not assessed client results.</div>`,
    )
  );
}
function projects() {
  return (
    heading(
      "Projects & Requests",
      "See work in progress and track requests with Quack Studios.",
      btn("New request", "request:new", "brief", "primary"),
    ) +
    `<div class="grid equal">${panel("Projects", "Milestones and progress", projectRows())}${panel("Support requests", "Requests and replies for this workspace", D.requests.map((r, i) => `<div class="list-row">${box("inbox")}<div class="flex"><strong>${r.name}</strong><small>${r.id} · ${r.desc} · ${r.date}</small></div>${statusPill(r.status)}${btn("View", "request:" + i, "arrow", "link")}</div>`).join(""))}</div>${panel("Agency activity", "Updates from Quack Studios", activityRows(), { icon: "activity" })}`
  );
}
function services() {
  let active = D.servicesList.filter((x) => x.active);
  return (
    heading("My Services", "View the services enabled for your organisation.") +
    panel(
      "Current services",
      "Managed by Quack Studios",
      active
        .map(
          (s, i) =>
            `<div class="list-row">${box(s.icon)}<div class="flex"><strong>${s.name}</strong><small>${s.desc}</small></div>${pill("Active", "green")}${btn("View details", "service:" + D.servicesList.indexOf(s), "arrow")}</div>`,
        )
        .join(""),
    ) +
    `<div style="margin-top:14px">${panel("My website", "Registered website", `<div class="row" style="justify-content:space-between"><div class="row">${I("globe")}<b>northline.example</b>${pill("Website live", "green")}</div><small>Demonstration domain</small></div>`)}</div><div class="section-label"><h2>Explore upgrades</h2></div><div class="grid three">${[
      [
        "Google Ads management",
        "Campaign strategy, optimisation and lead attribution.",
        "chart",
      ],
      [
        "Business automations",
        "Custom workflows and connected business applications.",
        "zap",
      ],
      [
        "Brand & website enhancements",
        "Extend your website with new experiences.",
        "grid",
      ],
    ]
      .map(
        ([n, d, ic], i) =>
          `<section class="panel service">${box(ic)}<h3>${n}</h3><p>${d}</p>${btn("Enquire about service", "upgrade:" + i, "arrow")}</section>`,
      )
      .join("")}</div>`
  );
}
function settings() {
  return (
    heading(
      "Settings & Integrations",
      "Manage reporting sources and workspace qualification rules.",
    ) +
    `<div class="grid three">${D.integrations.map((x, i) => `<section class="panel service"><div class="row"><span class="icon-box" style="font-size:10px;font-weight:700">${x.abbr}</span>${statusPill(x.status)}</div><h3>${x.name}</h3><p>${x.desc}</p><small>${x.detail}</small>${btn(i === 3 ? "Manage CRM connection" : "Setup details", "integration:" + i)}</section>`).join("")}</div><div style="margin-bottom:14px">${panel("Qualification & insights", "Rules apply to enquiries and the Action Centre.", `<div class="settings-row"><label>Required detail<input class="field" value="suburb" readonly></label><label>Unreviewed lead threshold<input class="field" type="number" value="3" min="1" id="threshold" readonly></label><label>Minimum enquiries per source<input class="field" type="number" value="7" min="1" id="minsource" readonly></label>${btn("Save rules", "save-rules", "", "primary")}</div>`)}</div>${panel("Workspace", "Australia/Brisbane · AUD", `<div class="row" style="justify-content:space-between"><div><h3>Northline Projects</h3><small>Commercial fit-out services · northline.example</small></div>${btn("Workspace details", "workspace", "settings")}</div>`)}`
  );
}
const renderer = {
  Overview: overview,
  "Website Analytics": analytics,
  Enquiries: enquiries,
  "Action Centre": actionCentre,
  CRM: crm,
  "Approved Reports": reports,
  "Projects & Requests": projects,
  "My Services": services,
  "Settings & Integrations": settings,
};
const wave =
  '<svg class="wave" viewBox="0 0 1550 270" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="waveGrad" x1="0" y1="0" x2=".9" y2="1"><stop stop-color="#f7f7fa"/><stop offset=".55" stop-color="#dce1e8"/><stop offset="1" stop-color="#f8f8fa"/></linearGradient><linearGradient id="waveGrad2" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e3e6ec"/><stop offset="1" stop-color="#fafafd"/></linearGradient></defs><path d="M0 165 C350 193 530 160 760 70 C1030 -45 1230 210 1550 47 V270 H0Z" fill="url(#waveGrad)"/><path d="M0 226 C380 240 615 208 840 126 C1110 30 1260 242 1550 114 V270 H0Z" fill="url(#waveGrad2)" stroke="#fff" stroke-opacity=".7"/><path d="M0 270 V250 C450 269 690 240 910 183 C1160 118 1340 244 1550 165 V270Z" fill="#f4f5f8" fill-opacity=".8"/></svg>';
function render() {
  root.innerHTML = `<div class="shell" data-page="${slug(state.page)}"><aside class="sidebar" aria-label="Client portal navigation"><div class="brand">${logo}<div><strong>Quack Portal</strong><small>CLIENT PORTAL</small></div></div><div class="workspace">${box("grid")}<div style="flex:1"><strong>Northline Projects</strong><small>Client workspace</small></div></div><div><div class="nav-label">WORKSPACE</div><nav class="nav">${pages
    .slice(0, 6)
    .map(
      ([p, i]) =>
        `<button data-action="nav:${p}" class="${p === state.page ? "active" : ""}" ${p === state.page ? 'aria-current="page"' : ""}>${I(i)}${p}</button>`,
    )
    .join(
      "",
    )}</nav></div><div><div class="nav-label">QUACK STUDIOS</div><nav class="nav">${pages
    .slice(6)
    .map(
      ([p, i]) =>
        `<button data-action="nav:${p}" class="${p === state.page ? "active" : ""}" ${p === state.page ? 'aria-current="page"' : ""}>${I(i)}${p}</button>`,
    )
    .join(
      "",
    )}</nav></div><div class="side-bottom"><div class="demo-label"><span class="dot"></span>Interactive demo</div>${btn("Reset demo", "reset", "activity")}<small>Illustrative data only</small></div></aside><section class="main" aria-label="Portal workspace">${wave}<header class="top"><div class="crumb">Northline Projects ${I("arrow")} <b>${state.page}</b></div><select class="mobile-nav" data-field="page" aria-label="Portal page">${opt(
    pages.map(([x]) => [x, x]),
    state.page,
  )}</select><div class="top-right"><span class="demo-label"><span class="dot"></span><span>Interactive demo <small>Illustrative data only</small></span></span>${select(
    "period",
    [
      [7, "Last 7 days"],
      [14, "Last 14 days"],
      [30, "Last 30 days"],
    ],
    state.period,
    "Reporting period",
  )}${btn("Export", "export", "download")}${btn("", "notifications", "bell")}${btn("Reset demo", "reset", "activity", "mobile-reset")}</div></header><div class="scroll-area" data-portal-scroll tabindex="0" role="region" aria-label="Portal page content"><div class="content">${renderer[state.page]()}<footer class="foot"><span>Quack Portal · QuackStudios</span><span>Fictional demonstration workspace · No live client data</span></footer></div></div></section></div>`;
  bindCharts();
}
function toast(message) {
  root.querySelector(".toast")?.remove();
  const notice = document.createElement("div");
  notice.className = "toast";
  notice.setAttribute("role", "status");
  notice.textContent = message;
  root.append(notice);
  setTimeout(() => notice.remove(), 3500);
}

let lastFocus;

function modal(title, body) {
  closeModal(false);
  lastFocus = shadow.activeElement;
  const overlay = document.createElement("div");
  overlay.className = "dialog-backdrop";
  overlay.innerHTML = `<div class="dialog" role="dialog" aria-modal="true" aria-label="${esc(title)}" data-portal-scroll><div class="row"><h2>${esc(title)}</h2>${btn("Close", "close", "close")}</div>${body}<div class="note" style="margin-top:16px">${I("info")} Demo only · no live data or external actions.</div></div>`;
  root.append(overlay);
  root.querySelector(".shell").inert = true;
  overlay.querySelector("button").focus({ preventScroll: true });
}

function closeModal(restoreFocus = true) {
  const overlay = root.querySelector(".dialog-backdrop");
  if (!overlay) return;
  overlay.remove();
  root.querySelector(".shell").inert = false;
  if (restoreFocus && lastFocus?.isConnected)
    lastFocus.focus({ preventScroll: true });
  lastFocus = null;
}

function updateView({ scrollToTop = false, focusHeading = false } = {}) {
  const focused = shadow.activeElement;
  const { action, field } = focused?.dataset ?? {};
  const previousScroll = root.querySelector(".scroll-area")?.scrollTop;
  render();
  const scrollArea = root.querySelector(".scroll-area");
  if (!scrollToTop) scrollArea.scrollTop = previousScroll ?? 0;
  const replacement = focusHeading
    ? root.querySelector(".heading h1")
    : field
      ? root.querySelector(`[data-field="${CSS.escape(field)}"]`)
      : action
        ? root.querySelector(
            `[data-action="${CSS.escape(action)}"]:not(:disabled)`,
          )
        : null;
  const focusTarget =
    replacement ?? (focused?.matches("button") ? scrollArea : null);
  if (focusTarget) {
    if (focusHeading) focusTarget.tabIndex = -1;
    focusTarget.focus({ preventScroll: true });
  }
}

function navigate(page) {
  const focusHeading = !shadow.activeElement?.matches(
    ".nav button, .mobile-nav",
  );
  Object.assign(state, {
    page,
    p: 1,
    tab: "Overview",
    q: "",
    qualification: "All qualifications",
    status: "All statuses",
    service: "All services",
    source: "All sources",
  });
  updateView({ scrollToTop: true, focusHeading });
}
function detail(l) {
  if (!l) return;
  modal(
    l.name,
    `<p>${l.company} · ${l.service}</p><div class="chips">${statusPill(l.qualification)}${statusPill(l.status)}</div><p><b>Source:</b> ${l.source}<br><b>Location:</b> ${l.suburb}<br><b>Received:</b> ${date(l.date)}, ${l.time}<br><b>Assigned to:</b> ${l.owner}</p><p>${esc(l.message)}</p><label>Qualification<select id="demo-qualification">${opt(
      ["Qualified", "Needs information", "Not qualified"].map((x) => [x, x]),
      l.qualification,
    )}</select></label><label>Internal note<textarea rows="3" placeholder="Add a demonstration note"></textarea></label>${btn("Save demo note", "save-note", "", "primary")}`,
  );
}
function handle(action) {
  if (unavailable(action)) return;
  const [cmd, ...parts] = action.split(":"),
    arg = parts.join(":");
  switch (cmd) {
    case "nav":
      navigate(arg);
      break;
    case "tab":
      state.tab = arg;
      updateView();
      break;
    case "prev":
      state.p--;
      updateView();
      break;
    case "next":
      state.p++;
      updateView();
      break;
    case "lead":
      detail(D.leadRows.find((x) => x.id === arg));
      break;
    case "contact":
      detail(D.contacts.find((x) => x.id === arg));
      break;
    case "deal": {
      const x = D.deals.find((d) => d.id === arg);
      modal(
        x.name,
        `<p>${x.contact} · ${x.source}</p><p>${pill(x.stage, stageTone(x.stage))} <b>${money(x.value)}</b> recorded opportunity value</p>`,
      );
      break;
    }
    case "report": {
      const x = D.reports[+arg];
      modal(
        x.name,
        `<div class="chips">${pill("Approved", "green")}<span class="report-score">${x.score}</span><small>/ 100 · illustrative score</small></div><p>${x.summary}</p><p><b>Example recommendations</b><br>Improve service-page clarity, measure enquiry quality and streamline mobile form completion.</p>`,
      );
      break;
    }
    case "request":
      modal(
        "New support request",
        '<label>Subject<input class="field" placeholder="Example website update"></label><label>Details<textarea rows="4" placeholder="Describe the request"></textarea></label>' +
          btn("Simulate request", "save-request", "", "primary"),
      );
      break;
    case "ask":
      modal(
        "About this reporting period",
        `<p>The demo workspace recorded ${n(stats().enquiries)} enquiries, of which ${n(stats().qualified)} are qualified. Review acquisition channels and unreviewed records to decide the next action.</p><p>This is a local example, not a live AI answer.</p>`,
      );
      break;
    case "notifications":
      modal(
        "Recent notifications",
        D.activity
          .slice(0, 3)
          .map((x) => `<p><b>${x[0]}</b><br>${x[1]} · ${x[2]}</p>`)
          .join(""),
      );
      break;
    case "close":
      closeModal();
      break;
    case "save-note":
    case "save-request":
      closeModal();
      toast("Demonstration only — no changes saved to a live system.");
      break;
    case "refresh":
      updateView();
      toast("Demo report list refreshed");
      break;
    case "reset":
      Object.assign(state, {
        period: 30,
        metric: "sessions",
        sort: "Newest first",
      });
      navigate("Overview");
      break;
  }
}
root.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (button && !button.disabled) handle(button.dataset.action);
  if (event.target.matches(".dialog-backdrop")) closeModal();
});

root.addEventListener("keydown", (event) => {
  const dialog = root.querySelector(".dialog");
  if (!dialog) return;
  if (event.key === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    closeModal();
  }
  if (event.key !== "Tab") return;
  const controls = [
    ...dialog.querySelectorAll(
      "button:not(:disabled), input, select, textarea",
    ),
  ];
  const first = controls[0];
  const last = controls.at(-1);
  if (event.shiftKey && shadow.activeElement === first) {
    event.preventDefault();
    last.focus({ preventScroll: true });
  } else if (!event.shiftKey && shadow.activeElement === last) {
    event.preventDefault();
    first.focus({ preventScroll: true });
  }
});

host.addEventListener("portal:deactivate", () => closeModal(false));

root.addEventListener("focusin", ({ target }) => {
  if (target.matches(":focus-visible")) {
    host.dispatchEvent(new CustomEvent("portal:keyboard-focus", { detail: target }));
  }
});

root.addEventListener("change", (event) => {
  const { field } = event.target.dataset;
  if (!field || field === "q") return;
  if (field === "page") {
    navigate(event.target.value);
    return;
  }
  state[field] =
    field === "period" ? Number(event.target.value) : event.target.value;
  state.p = 1;
  updateView();
});

root.addEventListener("input", (event) => {
  if (event.target.dataset.field !== "q") return;
  const { value, selectionStart, selectionEnd } = event.target;
  state.q = value;
  state.p = 1;
  updateView();
  root
    .querySelector('[data-field="q"]')
    .setSelectionRange(selectionStart, selectionEnd);
});

function bindCharts() {
  for (const svg of root.querySelectorAll("[data-chart]")) {
    const data =
        svg.dataset.chart === "crm"
          ? days().map((x) => ({
              date: x.date,
              contacts: D.contacts.filter((c) => c.date === x.date).length,
            }))
          : days(),
      key = svg.dataset.chart === "crm" ? "contacts" : state.metric,
      old = svg.dataset.chart === "crm" ? [] : previous().map((x) => x[key]),
      maxRaw = Math.max(...data.map((x) => x[key]), ...old, 1),
      unit = maxRaw > 300 ? 50 : maxRaw > 40 ? 10 : 1,
      max = Math.ceil(maxRaw / 4 / unit) * unit * 4;
    const tip = svg.querySelector(".tip");
    const showTip = (e) => {
      const pt = svg.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const q = pt.matrixTransform(svg.getScreenCTM().inverse());
      let i = Math.max(
        0,
        Math.min(
          data.length - 1,
          Math.round(((q.x - 50) / 836) * (data.length - 1)),
        ),
      );
      let x = 50 + (i * 836) / Math.max(1, data.length - 1),
        y = 13 + 201 * (1 - data[i][key] / max);
      tip.setAttribute("visibility", "visible");
      let line = tip.querySelector("line"),
        circle = tip.querySelector("circle"),
        rect = tip.querySelector("rect"),
        text = tip.querySelector("text");
      line.setAttribute("x1", x);
      line.setAttribute("x2", x);
      circle.setAttribute("cx", x);
      circle.setAttribute("cy", y);
      let tx = Math.min(750, x + 10),
        ty = Math.max(10, y - 44);
      rect.setAttribute("x", tx);
      rect.setAttribute("y", ty);
      text.setAttribute("transform", `translate(${tx} ${ty})`);
      tip.querySelector(".tip-date").textContent = short(data[i].date);
      tip.querySelector(".tip-value").textContent = n(data[i][key]) + " " + key;
    };
    svg.addEventListener("pointermove", showTip);
    svg.addEventListener("pointerup", showTip);
    svg.addEventListener("pointerleave", () =>
      tip.setAttribute("visibility", "hidden"),
    );
  }
}
render();
