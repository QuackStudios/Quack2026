/* Service details — desktop scroll chapters and mobile tabs. */
(function () {
  "use strict";

  const {
    asset,
    jsx,
    progressBetween,
    ResponsiveSection,
    ScrollStage,
    useEffect,
    useStageBounds,
    useState
  } = Varrow;
  const groups = [{
    id: "details-website-branding",
    title: "Website & branding",
    intro: "Build a recognisable brand and a website that makes it clear what you do, who you help and how to get in touch.",
    offerings: [
      ["Web design & development", "laptop", "Custom, responsive websites with clear navigation, fast pages and enquiry forms built around your customer journey."],
      ["Branding", "layers", "Visual identity, typography and colour, with practical guidelines your team can use across the website and other materials."],
      ["Copywriting", "text-lines", "Positioning, page copy and calls to action that help customers understand your offer and decide what to do next."],
    ],
    img: asset("varrow-meeting-room.webp"),
    pos: "55% 40%"
  }, {
    id: "details-search-campaigns",
    title: "Search campaigns",
    intro: "Reach people who are already looking for what you offer and give them a relevant page to land on.",
    offerings: [
      ["Search engine optimisation", "search", "Technical, on-page and local SEO to help the right customers find your services in organic search."],
      ["Google Ads", "megaphone", "Search campaigns shaped around high-intent queries, with keywords and ad copy matched to your services."],
      ["Landing pages & conversion tracking", "link-45deg", "Dedicated campaign pages and tracking for forms, calls and bookings so you can see which campaigns generate enquiries."],
    ],
    img: asset("varrow-diagnostic-meeting.webp"),
    pos: "40% 40%"
  }, {
    id: "details-crm-follow-up",
    title: "CRM & follow-up",
    intro: "Give every enquiry an owner and a clear next step, from the first message to the point it becomes a job.",
    offerings: [
      ["CRM & lead management", "layers", "Capture enquiries in one pipeline, assign them to the right people and track where each opportunity stands."],
      ["Business systems automation", "lightning-charge", "Connect your tools to automate reminders, approvals and handoffs, and reduce repetitive data entry."],
      ["AI chatbots", "chat", "Answer routine questions and collect the details your team needs to take over the conversation."],
    ],
    img: asset("varrow-handshake.webp"),
    pos: "50% 45%"
  }, {
    id: "details-data-diagnostics",
    title: "Data & diagnostics",
    intro: "See what brings people in, where they drop off, and what to improve first.",
    offerings: [
      ["Website audits", "search", "Review the site’s messaging, usability and technical health, then prioritise fixes that make it easier for people to enquire."],
      ["Analytics & conversion measurement", "bar-chart", "Set up meaningful events for forms, calls and bookings and review how visits turn into qualified enquiries."],
      ["Hosting, maintenance & ongoing improvements", "shield", "Keep the site reliable with managed hosting, updates and monitoring, then use what you learn to guide improvements."],
    ],
    img: asset("varrow-working-session.webp"),
    pos: "50% 35%"
  }];
  const headline = "Explore our services";
  const firstChapter = .12;
  const lastChapter = .97;
  const stops = groups.map(({ id }, index) => ({
    id,
    progress: firstChapter + (index + .35) / groups.length * (lastChapter - firstChapter)
  }));

  function ServiceDetail({ group }) {
    return jsx("div", {
      className: "service-detail",
      children: [
        jsx("h3", { children: group.title }),
        jsx("p", { className: "service-detail-intro", children: group.intro }),
        jsx("dl", {
          className: "service-offerings",
          children: group.offerings.map(([name, icon, description]) => jsx("div", {
            children: [
              jsx("dt", {
                children: [
                  jsx("span", {
                    className: "service-offering-icon",
                    "aria-hidden": true,
                    children: jsx("svg", {
                      focusable: "false",
                      children: jsx("use", { href: "/assets/contact-icons.svg?v=2#" + icon })
                    })
                  }),
                  jsx("span", { children: name })
                ]
              }),
              jsx("dd", { children: description })
            ]
          }, name))
        })
      ]
    });
  }

  function DesktopApproach() {
    const d = useStageBounds();
    const u = d.W - 48;
    return jsx(ScrollStage, {
      scrollLen: 1800,
      stops,
      children: e => {
        let s = progressBetween(e, 0, .14),
          n = progressBetween(e, firstChapter, lastChapter),
          i = Math.min(groups.length - .001, n * groups.length),
          l = Math.floor(i),
          o = i - l,
          c = headline.split("");
        return jsx("div", {
          className: "absolute inset-0",
          children: jsx("div", {
            style: {
              left: d.L + 24,
              top: d.T + 24,
              width: u,
              height: d.H - 48
            },
            className: "absolute overflow-hidden rounded-[20px] bg-[#FFFFFF] text-[#000000] ring-1 ring-inset ring-[#E1E1E1]",
            children: [jsx("div", {
              className: "absolute left-[24px] top-[24px] flex gap-[8px]",
              children: [jsx("span", {
                className: "rounded-full bg-[#1957D7] px-[14px] py-[7px] text-[12px] font-medium text-[#FFFFFF]",
                children: "Quack Studios"
              }), jsx("span", {
                className: "rounded-full bg-[#000000]/10 px-[14px] py-[7px] text-[12px] font-medium text-[#000000]/70",
                children: "Services"
              })]
            }), jsx("div", {
              className: "service-detail-photo absolute overflow-hidden bg-[#C9CFDD]",
              children: [groups.map((e, s) => {
                let n = 0 === s ? 1 : clampProgress((i - s + .18) / .36);
                return jsx("div", {
                  className: "absolute inset-0 overflow-hidden",
                  style: {
                    clipPath: `inset(${(1 - n) * 100}% 0 0 0)`
                  },
                  children: jsx("img", {
                    src: e.img,
                    alt: "",
                    className: "absolute inset-0 h-full w-full object-cover",
                    style: {
                      objectPosition: e.pos,
                      transform: `scale(${1.12 - .12 * n})`
                    }
                  })
                }, e.title);
              }), groups.map((e, s) => {
                let n = 0 === s ? 0 : clampProgress((i - s + .18) / .36);
                return n > 0 && n < 1 ? jsx("div", {
                  className: "absolute inset-x-0 h-[2px] bg-[#1957D7]",
                  style: {
                    top: `${(1 - n) * 100}%`
                  }
                }, s) : null;
              }), jsx("span", {
                className: "absolute bottom-[12px] left-[12px] rounded-full bg-[#FFFFFF]/85 px-[10px] py-[5px] font-['JetBrains_Mono',monospace] text-[11px] text-[#000000] backdrop-blur-[6px]",
                children: ["0", l + 1, " / 0", groups.length]
              })]
            }), jsx("h2", {
              className: "service-detail-reveal",
              "aria-label": headline,
              children: c.map((e, n) => {
                let r = Math.min(1, Math.max(0, (s * (c.length + 8) - n) / 8));
                return jsx("span", {
                  "aria-hidden": true,
                  style: {
                    opacity: .06 + .94 * r,
                    filter: `blur(${(1 - r) * 10}px)`
                  },
                  children: e
                }, n);
              })
            }), groups.map((group, index) => jsx("div", {
              className: "service-detail-layer",
              inert: index !== l,
              style: {
                opacity: +(index === l),
                transform: index === l ? "none" : "translateY(24px)"
              },
              children: jsx(ServiceDetail, { group })
            }, group.id)), jsx("nav", {
              "aria-label": "Service categories",
              className: "absolute bottom-[26px] left-[24px] right-[24px] grid grid-cols-4 gap-[24px]",
              children: groups.map((group, s) => jsx("a", {
                href: "#" + group.id,
                "aria-current": s === l ? "location" : undefined,
                className: "text-left",
                children: [jsx("div", {
                  className: "h-[2px] overflow-hidden rounded-full bg-[#000000]/10",
                  children: jsx("div", {
                    className: "h-full bg-[#1957D7]",
                    style: {
                      width: `${s < l ? 100 : s === l ? 100 * o : 0}%`
                    }
                  })
                }), jsx("div", {
                  className: `mt-[18px] text-[30px] font-light leading-[1.05] tracking-[-0.035em] transition-colors duration-500 ${s === l ? "service-detail-category-active" : "service-detail-category"}`,
                  children: group.title
                })]
              }, group.id))
            })]
          })
        });
      }
    });
  }
  function MobileApproach() {
    const fromHash = () => Math.max(0, groups.findIndex(group => "#" + group.id === location.hash));
    const [active, setActive] = useState(fromHash);
    const group = groups[active];
    useEffect(() => {
      const syncHash = () => setActive(fromHash());
      window.addEventListener("hashchange", syncHash);
      return () => window.removeEventListener("hashchange", syncHash);
    }, []);

    return jsx("div", {
      className: "service-detail-mobile px-[12px] py-[48px]",
      children: jsx("div", {
        className: "relative overflow-hidden rounded-[20px] bg-[#FFFFFF] p-[16px] ring-1 ring-inset ring-[#E1E1E1]",
        children: [
          ...groups.map(({ id }) => jsx("span", { id, className: "absolute left-0 top-0", "aria-hidden": true }, id)),
          jsx("h2", { className: "service-detail-mobile-heading", children: headline }),
          jsx("div", {
            className: "service-detail-tabs",
            role: "tablist",
            "aria-label": "Service categories",
            children: groups.map((entry, index) => jsx("button", {
              id: entry.id + "-tab",
              type: "button",
              role: "tab",
              "aria-selected": index === active,
              "aria-controls": "mobile-service-detail",
              tabIndex: index === active ? 0 : -1,
              onClick: () => setActive(index),
              onKeyDown: event => {
                const offsets = { ArrowLeft: -1, ArrowRight: 1 };
                if (!(event.key in offsets)) return;
                event.preventDefault();
                const next = (index + offsets[event.key] + groups.length) % groups.length;
                setActive(next);
                document.getElementById(groups[next].id + "-tab").focus();
              },
              children: entry.title
            }, entry.id))
          }),
          jsx("div", {
            id: "mobile-service-detail",
            role: "tabpanel",
            "aria-labelledby": group.id + "-tab",
            children: [
              jsx("div", {
                className: "h-[220px] overflow-hidden rounded-[12px]",
                children: jsx("img", {
                  src: group.img,
                  alt: "",
                  className: "h-full w-full object-cover",
                  style: { objectPosition: group.pos }
                })
              }),
              jsx(ServiceDetail, { group })
            ]
          })
        ]
      })
    });
  }
  function clampProgress(e) {
    return Math.min(1, Math.max(0, e));
  }
  function Approach() {
    return jsx(ResponsiveSection, {
      id: "approach",
      breakpoint: 1150,
      desktop: jsx(DesktopApproach, {}),
      mobile: jsx(MobileApproach, {})
    });
  }
  Varrow.sections.Approach = Approach;
})();
