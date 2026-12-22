/* Services — desktop and mobile layouts, content, and animation. */
(function () {
  "use strict";

  const {
    asset,
    ArrowIcon,
    jsx,
    ResponsiveSection,
    Reveal,
    SectionLabel,
    useEffect,
    useStageBounds,
    useStageScale,
    useState,
    useViewportWidth
  } = Varrow;
  const practices = [{
    id: "build",
    details: "#details-website-branding",
    title: "Websites, brand & copy",
    text: "Make the right first impression with a bespoke website, a recognisable visual identity and copy that tells visitors what to do next.",
    tags: [
      ["web-design-development", "Web design & development"],
      ["branding", "Branding"],
      ["copywriting", "Copywriting"]
    ],
    img: asset("varrow-meeting-room.webp"),
    pos: "55% 40%"
  }, {
    id: "attract",
    details: "#details-search-campaigns",
    title: "SEO & Google Ads",
    text: "Reach people already searching for what you offer. We bring together technical and local SEO, relevant landing pages and Google Ads with conversion tracking.",
    tags: [["seo", "SEO"], ["google-ads", "Google Ads"]],
    img: asset("varrow-diagnostic-meeting.webp"),
    pos: "50% 40%"
  }, {
    id: "convert",
    details: "#details-crm-follow-up",
    title: "CRM & automation",
    text: "Give every lead a next step. Capture and qualify enquiries in your CRM, give them an owner and automate repetitive tasks, approvals and handoffs.",
    tags: [
      ["crm-lead-management", "CRM & lead management"],
      ["business-systems-automation", "Business systems automation"],
      ["ai-chatbots", "AI chatbots"]
    ],
    img: asset("varrow-handshake.webp"),
    pos: "50% 45%"
  }, {
    id: "care",
    details: "#details-data-diagnostics",
    title: "Data & diagnostics",
    text: "Find what’s working and what needs attention. We connect website audits and conversion measurement with practical ongoing improvements.",
    tags: [
      ["website-audits", "Website audits"],
      ["conversion-measurement", "Conversion measurement"],
      ["managed-hosting", "Managed hosting"],
      ["website-maintenance", "Website maintenance"],
      ["continuous-improvement", "Continuous improvement"]
    ],
    img: asset("varrow-working-session.webp"),
    pos: "50% 35%"
  }];

  function selectedPractice() {
    const id = location.hash.slice(1);
    return Math.max(0, practices.findIndex(practice =>
      practice.id === id || practice.tags.some(([tagId]) => tagId === id)
    ));
  }

  function cardAnchors(practice) {
    return [practice.id, ...practice.tags.map(([id]) => id)].map(id => jsx("span", {
      id,
      className: "service-card-anchor",
      "aria-hidden": true
    }, id));
  }

  function CardAction() {
    return jsx("span", {
      className: "service-card-action",
      children: ["Explore services", jsx(ArrowIcon)]
    });
  }

  function ServiceCard({
    s: e,
    i: s,
    open: n,
    onOpen: r,
    extra: i = 0
  }) {
    return jsx("a", {
      href: e.details,
      onMouseEnter: r,
      onFocus: r,
      "aria-label": e.title,
      className: "service-overview-card relative h-[540px] shrink-0 cursor-pointer overflow-hidden rounded-[20px] bg-[#000000] text-[#FFFFFF] transition-[width] duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)]",
      style: {
        width: n ? 784 + .4 * i : 224 + .2 * i
      },
      children: [cardAnchors(e), jsx("img", {
        src: e.img,
        alt: "",
        className: "absolute inset-0 h-full w-full object-cover transition-[transform,opacity] duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)]",
        style: {
          objectPosition: e.pos,
          transform: n ? "scale(1)" : "scale(1.12)",
          opacity: n ? 1 : .55
        }
      }), jsx("div", {
        className: "absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.85),rgba(0,0,0,0.15)_55%,rgba(0,0,0,0.35))]"
      }), jsx("div", {
        className: "absolute left-[24px] top-[22px] flex items-center gap-[10px]",
        children: [jsx("span", {
          className: `flex h-[34px] w-[34px] items-center justify-center rounded-full text-[13px] font-medium transition-colors duration-500 ${n ? "bg-[#1957D7]" : "bg-[#FFFFFF]/15"}`,
          children: ["0", s + 1]
        }), jsx("span", {
          className: "font-['JetBrains_Mono',monospace] text-[11px] uppercase tracking-[0.08em] text-[#FFFFFF]/70",
          style: {
            opacity: +!!n,
            transition: "opacity 500ms"
          },
          children: e.id
        })]
      }), jsx("div", {
        className: "absolute bottom-[28px] left-[24px] origin-bottom-left whitespace-nowrap text-[34px] font-medium tracking-[-0.04em]",
        style: {
          opacity: +!n,
          transform: "translateX(34px) rotate(-90deg)",
          transition: "opacity 400ms"
        },
        children: e.title
      }), jsx("div", {
        "aria-hidden": !n,
        className: "absolute bottom-[28px] left-[28px] w-[600px]",
        style: {
          opacity: +!!n,
          transform: n ? "none" : "translateY(20px)",
          transition: "opacity 600ms ease 200ms, transform 800ms cubic-bezier(0.16,1,0.3,1) 150ms"
        },
        children: [jsx("div", {
          className: "text-[48px] font-medium leading-[1] tracking-[-0.03em]",
          children: e.title
        }), jsx("p", {
          className: "mt-[14px] w-[520px] text-[16px] leading-[1.6] text-[#FFFFFF]/75",
          children: e.text
        }), jsx("div", {
          className: "mt-[18px] flex flex-wrap gap-[8px]",
          children: e.tags.map(([id, label]) => jsx("span", {
            className: "rounded-full bg-[#FFFFFF]/10 px-[12px] py-[6px] text-[13px] font-medium backdrop-blur-[8px]",
            children: label
          }, id))
        }), jsx("div", {
          className: "mt-[22px] flex items-center gap-[20px]",
          children: jsx(CardAction)
        })]
      })]
    });
  }
  function DesktopServices({ headingTag }) {
    const [active, setActive] = useState(selectedPractice);
    const u = Math.max(0, -useStageBounds().L - 48);
    useEffect(() => {
      const syncHash = () => setActive(selectedPractice());
      window.addEventListener("hashchange", syncHash);
      return () => window.removeEventListener("hashchange", syncHash);
    }, []);
    return jsx(FixedStage, {
      height: 900,
      children: [jsx("div", {
        style: positionBox(48 - u, 96, 800),
        children: [jsx(Reveal, {
          children: jsx(SectionLabel, {
            children: "Services"
          })
        }), jsx(Reveal, {
          delay: 150,
          children: jsx(headingTag, {
            className: "mt-[16px] text-[52px] font-medium leading-[1.02] tracking-[-0.035em]",
            children: ["Four service areas", jsx("span", {
              className: "text-[#636363]",
              children: ", one connected system."
            })]
          })
        })]
      }), jsx(Reveal, {
        delay: 250,
        style: positionBox(1152 + u, 130, 400),
        children: jsx("p", {
          className: "text-[17px] leading-[1.6] text-[#636363]",
          children: "Start with the part that needs attention now. We’ll help it work with the rest of your website, marketing and sales process."
        })
      }), jsx(Reveal, {
        delay: 200,
        style: positionBox(48 - u, 296, 1504 + 2 * u, 540),
        children: jsx("div", {
          className: "flex gap-[16px]",
          children: practices.map((e, s) => jsx(ServiceCard, {
            s: e,
            i: s,
            open: active === s,
            onOpen: () => setActive(s),
            extra: 2 * u
          }, e.title))
        })
      })]
    });
  }
  function MobileServices({ headingTag }) {
    return jsx("div", {
      className: "px-[20px] py-[56px]",
      children: [jsx(Reveal, {
        children: [jsx(SectionLabel, {
          children: "Services"
        }), jsx(headingTag, {
          className: "mt-[12px] text-[36px] font-medium leading-[1.05] tracking-[-0.035em]",
          children: ["Four service areas", jsx("span", {
            className: "text-[#636363]",
            children: ", one connected system."
          })]
        })]
      }), jsx("div", {
        className: "mt-[24px] grid gap-[12px]",
        children: practices.map((e, s) => jsx(Reveal, {
          delay: 60 * s,
          children: jsx("a", {
            href: e.details,
            "aria-label": e.title,
            className: "service-overview-card block relative h-[380px] overflow-hidden rounded-[18px] bg-[#000000] text-[#FFFFFF]",
            children: [cardAnchors(e), jsx("img", {
              src: e.img,
              alt: "",
              className: "absolute inset-0 h-full w-full object-cover",
              style: {
                objectPosition: e.pos
              }
            }), jsx("div", {
              className: "absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.88),rgba(0,0,0,0.1)_60%)]"
            }), jsx("span", {
              className: "absolute left-[16px] top-[16px] flex h-[30px] w-[30px] items-center justify-center rounded-full bg-[#1957D7] text-[12px] font-medium",
              children: ["0", s + 1]
            }), jsx("div", {
              className: "absolute bottom-[18px] left-[18px] right-[18px]",
              children: [jsx("div", {
                className: "text-[28px] font-medium tracking-[-0.04em]",
                children: e.title
              }), jsx("p", {
                className: "mt-[8px] text-[14px] leading-[1.55] text-[#FFFFFF]/75",
                children: e.text
              }), jsx("div", {
                className: "service-mobile-tags text-[13px] text-[#FFFFFF]/70",
                children: e.tags.map(([id, label]) => jsx("span", { children: label }, id))
              }), jsx(CardAction)]
            })]
          })
        }, e.title))
      })]
    });
  }
  function positionBox(e, t, s, n) {
    return {
      position: "absolute",
      left: e,
      top: t,
      width: s,
      height: n
    };
  }
  function FixedStage({
    height: e,
    children: s
  }) {
    let n = useStageScale(),
      r = (useViewportWidth() - 1600 * n) / 2;
    return jsx("div", {
      className: "relative w-full overflow-hidden",
      style: {
        height: e * n
      },
      children: jsx("div", {
        className: "absolute top-0",
        style: {
          left: r,
          width: 1600,
          height: e,
          transform: `scale(${n})`,
          transformOrigin: "top left"
        },
        children: s
      })
    });
  }
  function Services({ headingTag = "h2" }) {
    return jsx(ResponsiveSection, {
      id: "services",
      desktop: jsx(DesktopServices, { headingTag }),
      mobile: jsx(MobileServices, { headingTag })
    });
  }
  Varrow.sections.Services = Services;
})();
