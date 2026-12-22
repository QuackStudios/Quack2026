/* Fictional workspace. No production records or connections. */
export const fixtures = (() => {
  const fmtDate = (offset) => {
    const d = new Date(Date.UTC(2026, 11, 5 - offset));
    return d.toISOString().slice(0, 10);
  };
  const apport = (total, weights) => {
    let s = weights.reduce((a, b) => a + b, 0),
      a = weights.map((w) => Math.floor((total * w) / s)),
      r = total - a.reduce((a, b) => a + b, 0);
    for (let i = 0; i < r; i++) a[i % a.length]++;
    return a;
  };
  const weeks = [0.72, 0.87, 0.81, 1.03, 0.96, 1.08, 0.94];
  const weights = Array.from(
    { length: 30 },
    (_, i) => (0.45 + i * 0.044) * weeks[i % 7],
  );
  const totals = {
    sessions: 12840,
    enquiries: 312,
    qualified: 198,
    engaged: 4392,
    users: 9680,
    keyEvents: 346,
    clicks: 1842,
    impressions: 43600,
  };
  const prev = {
    sessions: 7625,
    enquiries: 162,
    qualified: 105,
    engaged: 2481,
    users: 5860,
    keyEvents: 190,
    clicks: 1230,
    impressions: 31900,
  };
  const build = (n, t) => {
    let a = {};
    for (const k in t) a[k] = apport(t[k], weights);
    return Array.from({ length: 30 }, (_, i) => ({
      date: fmtDate(n + 29 - i),
      ...Object.fromEntries(Object.keys(t).map((k) => [k, a[k][i]])),
    }));
  };
  const daily = [...build(30, prev), ...build(0, totals)];
  const channels = [
    "Organic Search",
    "Paid Search",
    "Direct",
    "Referral",
    "Organic Social",
  ];
  const channelTotals = apport(totals.sessions, [39, 32, 19, 7, 3]);
  const first = [
    "Jackson",
    "Emma",
    "Marcus",
    "Lauren",
    "Alex",
    "Sophie",
    "Jordan",
    "Taylor",
    "Casey",
    "Morgan",
    "Riley",
    "Avery",
    "Quinn",
    "Drew",
    "Jamie",
    "Blake",
    "Sam",
    "Charlie",
    "Harper",
    "Cameron",
  ];
  const last = [
    "Steele",
    "Richards",
    "Tyler",
    "Bennett",
    "Morgan",
    "Wells",
    "Reed",
    "Brooks",
    "Patel",
    "Lee",
    "Chen",
    "Collins",
    "Foster",
    "Carter",
    "Price",
    "Hayes",
  ];
  const services = [
    "Commercial fit-out",
    "Office refurbishment",
    "Workplace design",
    "Project consultation",
  ];
  const leadRows = [];
  let index = 0;
  for (const day of [...daily].reverse())
    for (let j = 0; j < day.enquiries; j++) {
      const i = index++;
      const n = first[i % 20] + " " + last[(Math.floor(i / 20) + i) % 16];
      leadRows.push({
        id: "E-" + String(2601 + i),
        name: n,
        company: [
          "Brightside Co.",
          "Atlas Digital",
          "Northwind Studio",
          "Maple Group",
          "Cedar & Stone",
          "Orion Partners",
          "Field & Co.",
          "Lumen Labs",
        ][i % 8],
        service: services[i % 4],
        source: channels[[1, 0, 1, 2, 0, 3, 1, 4][i % 8]],
        date: day.date,
        time: ["10:42 am", "10:18 am", "9:56 am", "9:24 am", "8:51 am"][j % 5],
        qualification:
          Math.floor(((j + 1) * day.qualified) / day.enquiries) >
          Math.floor((j * day.qualified) / day.enquiries)
            ? "Qualified"
            : j % 5 === 4
              ? "Not qualified"
              : "Needs information",
        status:
          j === 0
            ? "New"
            : j % 4 === 0
              ? "Contacted"
              : j % 4 === 1
                ? "In progress"
                : j % 4 === 2
                  ? "Reviewed"
                  : "New",
        suburb: [
          "Brisbane City",
          "Fortitude Valley",
          "Newstead",
          "South Brisbane",
          "Milton",
          "West End",
        ][i % 6],
        message:
          "We are planning a commercial workspace project and would like to discuss scope, timing and the next steps.",
        owner: ["Sales team", "Jordan P.", "Alex M."][i % 3],
      });
    }
  const currentLeads = leadRows.filter((x) => x.date >= fmtDate(29));
  const contacts = Array.from({ length: 96 }, (_, i) => ({
    ...currentLeads[Math.floor((i * currentLeads.length) / 96)],
    id: "C-" + (1201 + i),
  }));
  const stages = [
    "New opportunity",
    "Qualified",
    "Proposal sent",
    "Negotiation",
    "Won",
    "Lost",
  ];
  const stageCounts = [10, 8, 7, 5, 12, 6];
  const deals = Array.from({ length: 48 }, (_, i) => {
    const contact = contacts[(i * 17) % 96];
    let j = i,
      stage = 0;
    while (j >= stageCounts[stage]) {
      j -= stageCounts[stage];
      stage++;
    }
    return {
      id: "O-" + (601 + i),
      name: contact.company + " · " + services[i % 4],
      contact: contact.name,
      source: contact.source,
      stage: stages[stage],
      value: [12000, 18000, 24000, 32000, 45000, 55000, 16000, 28000][i % 8],
      date: contact.date,
    };
  });
  const reports = [
    {
      name: "Website growth & conversion audit",
      type: "Website audit",
      date: "2026-12-02",
      score: 84,
      status: "Approved",
      summary:
        "Review of website conversion paths, messaging, mobile experience and lead capture.",
    },
    {
      name: "November SEO performance review",
      type: "SEO review",
      date: "2026-11-26",
      score: 79,
      status: "Approved",
      summary:
        "Organic visibility, technical SEO and opportunities to improve service-page discovery.",
    },
    {
      name: "Lead capture & qualification review",
      type: "Website audit",
      date: "2026-11-18",
      score: 88,
      status: "Approved",
      summary:
        "Review of enquiry forms, CRM hand-offs, qualification rules and follow-up visibility.",
    },
  ];
  const projects = [
    {
      name: "Lead capture & CRM optimisation",
      desc: "CRM integration · Optimisation",
      progress: 75,
      status: "In progress",
      next: "Validate enquiry routing rules",
      date: "9 Dec 2026",
    },
    {
      name: "Local search growth programme",
      desc: "SEO · Ongoing growth",
      progress: 60,
      status: "In progress",
      next: "Publish location-page updates",
      date: "12 Dec 2026",
    },
    {
      name: "Website launch & handover",
      desc: "Website · Completed",
      progress: 100,
      status: "Completed",
      next: "Website live and handed over",
      date: "16 Oct 2026",
    },
  ];
  const requests = [
    {
      name: "Update commercial project gallery",
      desc: "Website care",
      status: "In progress",
      date: "4 Dec 2026",
      id: "REQ-1024",
    },
    {
      name: "Add new service enquiry field",
      desc: "LeadFlow",
      status: "Awaiting review",
      date: "3 Dec 2026",
      id: "REQ-1021",
    },
    {
      name: "November performance report",
      desc: "Analytics",
      status: "Resolved",
      date: "30 Nov 2026",
      id: "REQ-1018",
    },
  ];
  const activity = [
    [
      "Website enquiry captured",
      "Commercial fit-out · Google Ads",
      "Today, 10:42 am",
      "inbox",
    ],
    [
      "CRM synchronisation completed",
      "Contacts and opportunities updated",
      "Today, 9:30 am",
      "layers",
    ],
    [
      "Website growth audit approved",
      "Available in Approved Reports",
      "2 Dec, 2:15 pm",
      "file",
    ],
    [
      "Local SEO updates published",
      "Service pages and metadata updated",
      "1 Dec, 11:20 am",
      "globe",
    ],
  ];
  const servicesList = [
    {
      name: "CRM Integration",
      desc: "Connected contacts and opportunities from your CRM.",
      active: true,
      icon: "layers",
    },
    {
      name: "LeadFlow",
      desc: "Website enquiry capture and qualification.",
      active: true,
      icon: "inbox",
    },
    {
      name: "Local SEO",
      desc: "Search visibility and optimisation.",
      active: true,
      icon: "search",
    },
    {
      name: "Website Analytics",
      desc: "Website performance reporting.",
      active: true,
      icon: "chart",
    },
    {
      name: "Website Care",
      desc: "Maintenance and support for your website.",
      active: true,
      icon: "shield",
    },
  ];
  const integrations = [
    {
      name: "Google Analytics 4",
      abbr: "GA",
      desc: "Website traffic and acquisition",
      status: "Connected",
      detail: "Last successful sync · 5 Dec 2026, 2:54 pm",
    },
    {
      name: "Search Console",
      abbr: "SC",
      desc: "Organic search visibility",
      status: "Connected",
      detail: "Finalised data · 2 Dec 2026",
    },
    {
      name: "Website forms",
      abbr: "WF",
      desc: "Enquiry intake and attribution",
      status: "Registered",
      detail: "Ready for signed website deliveries",
    },
    {
      name: "CRM connection",
      abbr: "CRM",
      desc: "Contacts and opportunities from a connected CRM",
      status: "Connected",
      detail: "Last successful sync · 5 Dec 2026, 9:30 am",
    },
    {
      name: "Bookings & payments",
      abbr: "BP",
      desc: "Bookings, orders and payment records",
      status: "Disconnected",
      detail: "No live connection in this demo",
    },
  ];
  return {
    workspace: {
      name: "Northline Projects",
      type: "Commercial fit-out services",
      domain: "northline.example",
      timezone: "Australia/Brisbane",
      currency: "AUD",
      demo: true,
    },
    daily,
    leadRows,
    contacts,
    deals,
    stages,
    channels,
    channelTotals,
    reports,
    projects,
    requests,
    activity,
    servicesList,
    integrations,
    totals,
    prev,
  };
})();
