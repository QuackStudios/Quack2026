/* Method — desktop and mobile layouts, content, and animation. */
(function () {
  "use strict";

  const {
    jsx,
    progressBetween,
    ResponsiveSection,
    Reveal,
    ScrollStage,
    SectionLabel,
    useEffect,
    useReducedMotion,
    useStageBounds,
    useState,
    useVisibility
  } = Varrow;
  const planLayers = [{
      name: "Website & branding",
      text: "Give people a reason to remember you and a clear next step when they land on your website."
    }, {
      name: "Search campaigns",
      text: "Reach the people already searching for what you offer and give them a page that answers their question."
    }, {
      name: "CRM & follow-up",
      text: "Give each enquiry an owner, a clear path to follow-up and a place in your pipeline."
    }, {
      name: "Data & diagnostics",
      text: "Look at how people find your site, where they drop off and what happens after they enquire."
    }],
    outcomeLabels = ["CLEARER MESSAGING", "BETTER-FIT LEADS", "FASTER FOLLOW-UP"];
  function LayerTile({
    i: e,
    lift: s,
    size: n
  }) {
    let a = e === 0;
    const depth = planLayers.length - 1 - e;
    return jsx("div", {
      className: "absolute left-0 top-0 rounded-[18px]",
      style: {
        width: n,
        height: n,
        transform: `translateZ(${22 * depth + s}px)`,
        boxShadow: a ? "0 0 70px rgba(25,87,215,0.55), inset 0 0 40px rgba(170,205,255,0.35)" : "0 0 30px rgba(25,87,215,0.2)",
        backgroundImage: a ? "radial-gradient(rgba(226,240,255,0.9) 1.3px, transparent 1.6px), linear-gradient(135deg,rgba(79,145,255,0.85),rgba(25,87,215,0.6))" : `linear-gradient(rgba(115,173,255,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(115,173,255,0.16) 1px, transparent 1px), linear-gradient(135deg,rgba(25,87,215,${.12 + .07 * e}),rgba(12,39,89,${.5 + .05 * e}))`,
        backgroundSize: a ? "18px 18px, 100% 100%" : "32px 32px, 32px 32px, 100% 100%",
        outline: "1px solid rgba(117,177,255,0.45)"
      },
      children: jsx("span", {
        className: "absolute bottom-[14px] left-[16px] font-['JetBrains_Mono',monospace] text-[11px] uppercase tracking-[0.08em] text-[#DAEAFF]/85",
        children: ["L", e + 1, " · ", planLayers[e].name]
      })
    });
  }
  function LayerStack({
    spread: e,
    size: s
  }) {
    return jsx("div", {
      style: {
        perspective: 2e3,
        width: s,
        height: s
      },
      children: jsx("div", {
        className: "relative",
        style: {
          width: s,
          height: s,
          transformStyle: "preserve-3d",
          transform: "rotateX(58deg) rotateZ(-40deg)"
        },
        children: planLayers.map((n, r) => jsx(LayerTile, {
          i: r,
          lift: e * (planLayers.length - 1 - r) * 72,
          size: s
        }, r))
      })
    });
  }
  let stageCosine = Math.cos(58 * Math.PI / 180),
    stageSine = Math.sin(58 * Math.PI / 180);
  function projectLayer(e, t, s) {
    const depth = planLayers.length - 1 - e;
    let n = 22 * depth + t * depth * 72,
      r = 2e3 / (2e3 - (-23.36999999999999 * stageSine + n * stageCosine));
    return {
      x: 570 + -267.71 * r,
      y: s + 190 + (-23.36999999999999 * stageCosine - n * stageSine) * r
    };
  }
  function DesktopMethod() {
    let i = useReducedMotion(),
      l = Math.max(0, -useStageBounds().L - 48);
    return jsx(ScrollStage, {
      scrollLen: 1200,
      bg: "#0B1C39",
      children: e => {
        let s = i ? 1 : progressBetween(e, .05, .6),
          n = 360 - 50 * progressBetween(e, .6, 1),
          o = Math.min(planLayers.length - 1, Math.floor(s * planLayers.length));
        return jsx("div", {
          className: "absolute inset-0",
          children: [jsx("div", {
            className: "absolute inset-0",
            style: {
              transform: `translateX(${-l}px)`
            },
            children: [jsx("div", {
              style: positionBox(260, 300, 600, 500),
              className: "rounded-full bg-[#1957D7]/20 blur-[130px]"
            }), jsx("div", {
              style: {
                ...positionBox(380, n, 380, 380)
              },
              children: jsx(LayerStack, {
                spread: s,
                size: 380
              })
            }), jsx("div", {
              style: {
                ...positionBox(48, 150, 220),
                opacity: progressBetween(s, 0, .2)
              },
              children: jsx(SectionLabel, {
                className: "!text-[11px] !opacity-50",
                children: "Stack · 4 layers"
              })
            }), jsx("svg", {
              className: "pointer-events-none absolute left-0 top-0 h-[900px] w-[900px]",
              viewBox: "0 0 900 900",
              "aria-hidden": true,
              children: planLayers.map((e, r) => {
                let a = i ? 1 : progressBetween(s, .2 * r, .2 * r + .2),
                  A = projectLayer(r, s, n),
                  l = r === o;
                return jsx("g", {
                  style: {
                    opacity: a
                  },
                  children: [jsx("line", {
                    x1: 244,
                    y1: A.y,
                    x2: 244 + (A.x - 10 - 244) * a,
                    y2: A.y,
                    stroke: l ? "#8DB8FF" : "rgba(148,189,255,0.45)",
                    strokeWidth: "1",
                    strokeDasharray: l ? void 0 : "3 4"
                  }), jsx("circle", {
                    cx: A.x,
                    cy: A.y,
                    r: l ? 5 : 3.5,
                    fill: l ? "#8DB8FF" : "#0B1C39",
                    stroke: "#8BB7FF",
                    strokeWidth: "1.2"
                  }), l && jsx("circle", {
                    cx: A.x,
                    cy: A.y,
                    r: "11",
                    fill: "none",
                    stroke: "#8DB8FF",
                    strokeOpacity: "0.5"
                  })]
                }, r);
              })
            }), planLayers.map((e, r) => {
              let a = i ? 1 : progressBetween(s, .2 * r, .2 * r + .2),
                A = projectLayer(r, s, n),
                l = r === o;
              return jsx("div", {
                className: "absolute flex w-[196px] items-center justify-end gap-[8px] text-right",
                style: {
                  left: 40,
                  top: A.y - 11,
                  opacity: a,
                  transform: `translateX(${-((1 - a) * 16)}px)`
                },
                children: [jsx("span", {
                  className: `text-[14px] font-medium tracking-[-0.02em] transition-colors duration-300 ${l ? "text-[#FFFFFF]" : "text-[#FFFFFF]/45"}`,
                  children: e.name
                }), jsx("span", {
                  className: `rounded-[4px] px-[5px] py-[1px] font-['JetBrains_Mono',monospace] text-[11px] transition-colors duration-300 ${l ? "bg-[#1957D7] text-[#FFFFFF]" : "bg-[#FFFFFF]/10 text-[#FFFFFF]/60"}`,
                  children: ["L", r + 1]
                })]
              }, e.name);
            }), jsx("div", {
              style: {
                ...positionBox(48, 800, 900),
                opacity: progressBetween(e, .45, .65)
              },
              children: progressBetween(e, .45, .65) > 0 && jsx(ScrambledHeadline, {
                words: outcomeLabels,
                className: "font-['JetBrains_Mono',monospace] text-[30px] font-medium uppercase leading-[1] services-method-accent"
              })
            })]
          }), jsx("div", {
            className: "absolute inset-0",
            style: {
              transform: `translateX(${l}px)`
            },
            children: [jsx("div", {
              style: positionBox(980, 96, 572),
              children: [jsx(SectionLabel, {
                children: "How every plan is built"
              }), jsx("h2", {
                className: "mt-[16px] text-[48px] font-medium leading-[1.02] tracking-[-0.035em]",
                children: ["Four layers", jsx("span", {
                  className: "text-[#FFFFFF]/45",
                  children: ", built to keep working after we leave."
                })]
              })]
            }), planLayers.map((e, n) => {
              let a = i ? 1 : progressBetween(s, .2 * n, .2 * n + .2),
                l = n === o;
              return jsx("div", {
                style: {
                  ...positionBox(980, 330 + 104 * n, 572),
                  opacity: a,
                  transform: `translateX(${(1 - a) * 30}px)`
                },
                className: `flex items-center gap-[18px] border-t pt-[16px] transition-colors duration-300 ${l ? "border-[#1957D7]/60" : "border-[#FFFFFF]/10"}`,
                children: [jsx("span", {
                  className: `flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full text-[14px] font-medium transition-colors duration-300 ${l ? "bg-[#1957D7] text-[#FFFFFF]" : "bg-[#1957D7]/15 services-method-accent"}`,
                  children: ["L", n + 1]
                }), jsx("div", {
                  className: "w-[200px] text-[21px] font-medium tracking-[-0.03em]",
                  children: e.name
                }), jsx("p", {
                  className: "flex-1 text-[14px] leading-[1.55] text-[#FFFFFF]/60",
                  children: e.text
                })]
              }, e.name);
            })]
          })]
        });
      }
    });
  }
  function MobileMethod() {
    return jsx("div", {
      className: "relative overflow-hidden px-[20px] py-[56px]",
      children: [jsx(Reveal, {
        children: [jsx(SectionLabel, {
          children: "How every plan is built"
        }), jsx("h2", {
          className: "mt-[12px] text-[36px] font-medium leading-[1.05] tracking-[-0.035em]",
          children: ["Four layers", jsx("span", {
            className: "text-[#FFFFFF]/45",
            children: ", built to keep working after we leave."
          })]
        })]
      }), jsx("div", {
        className: "mt-[40px] flex h-[360px] items-center justify-center",
        children: jsx(LayerStack, {
          spread: .7,
          size: 220
        })
      }), jsx("div", {
        className: "grid gap-[10px]",
        children: planLayers.map((e, s) => jsx(Reveal, {
          delay: 60 * s,
          children: jsx("div", {
            className: "rounded-[10px] services-method-note p-[14px] ring-1 ring-inset ring-[#FFFFFF]/10",
            children: [jsx("div", {
              className: "font-['JetBrains_Mono',monospace] text-[12px] uppercase tracking-[0.08em]",
              children: ["0", s + 1, " · ", e.name]
            }), jsx("p", {
              className: "mt-[6px] text-[14px] leading-[1.55] text-[#FFFFFF]/60",
              children: e.text
            })]
          })
        }, e.name))
      }), jsx("div", {
        className: "mt-[28px]",
        children: jsx(ScrambledHeadline, {
          words: outcomeLabels,
          className: "font-['JetBrains_Mono',monospace] text-[22px] font-medium uppercase services-method-accent"
        })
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
  let scrambleCharacters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/#%+";
  function ScrambledHeadline({
    words: e,
    className: n = ""
  }) {
    let [r, a] = useVisibility(.2),
      i = useReducedMotion(),
      [A, l] = useState(e[0]);
    useEffect(() => {
      if (!a || i) return l(e[0]);
      let t = 0,
        s = 0,
        n = 0,
        r = 0,
        A = a => {
          if (n = requestAnimationFrame(A), a - r < 45) return;
          r = a;
          s++;
          let i = e[t],
            o = Math.floor(s / 2);
          if (l(i.split("").map((e, t) => " " === e || t < o ? e : scrambleCharacters[Math.floor(Math.random() * scrambleCharacters.length)]).join("")), o > i.length) {
            if (1 === e.length) return cancelAnimationFrame(n);
            o > i.length + 30 && (t = (t + 1) % e.length, s = 0);
          }
        };
      n = requestAnimationFrame(A);
      return () => cancelAnimationFrame(n);
    }, [a, i, e.join("|")]);
    return jsx("span", {
      ref: r,
      className: n,
      children: A
    });
  }
  function Method() {
    return jsx(ResponsiveSection, {
      id: "method",
      dark: true,
      desktop: jsx(DesktopMethod, {}),
      mobile: jsx(MobileMethod, {})
    });
  }
  Varrow.sections.Method = Method;
})();
