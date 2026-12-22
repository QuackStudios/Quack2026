/* Process — desktop and mobile layouts, content, and animation. */
(function () {
  "use strict";

  const {
    jsx,
    ResponsiveSection,
    Reveal,
    ScrollStage,
    SectionLabel,
    useStageBounds
  } = Varrow;
  let milestones = [{
    when: "Discover",
    title: "Discovery call",
    text: "We talk through your goals, what you already have in place and where the current setup slows you down."
  }, {
    when: "Review",
    title: "Diagnostic",
    text: "We review the site and enquiry journey, then identify the first changes worth making."
  }, {
    when: "Plan",
    title: "Plan sign-off",
    text: "Agree on the scope, milestones and the measures we will use to see how the work is going."
  }, {
    when: "Launch",
    title: "Build and launch",
    text: "Put the first improvements in front of real users and check how they respond."
  }, {
    when: "Improve",
    title: "Review progress",
    text: "Look at the early results together and decide what to refine next."
  }];
  function DesktopProcess() {
    let wideStageInset = Math.max(0, -useStageBounds().L - 48);
    return jsx(ScrollStage, {
      scrollLen: 1700,
      children: e => {
        let s = Math.min(1, Math.max(0, (e - .05) / .87)),
          n = s * (milestones.length - 1),
          i = Math.round(n);
        return jsx("div", {
          className: "absolute inset-0",
          children: [jsx("div", {
            className: "absolute top-[110px] w-[600px]",
            style: {
              left: 48 - wideStageInset
            },
            children: [jsx(SectionLabel, {
              children: "Process"
            }), jsx("h2", {
              className: "mt-[16px] text-[52px] font-medium leading-[1.02] tracking-[-0.035em]",
              children: ["From first conversation", jsx("span", {
                className: "text-[#636363]",
                children: " to ongoing improvement."
              })]
            }), jsx("p", {
              className: "mt-[24px] w-[480px] text-[17px] leading-[1.6] text-[#636363]",
              children: "We agree on the scope, explain our recommendations and keep you informed as the work progresses."
            }), jsx("div", {
              className: "mt-[32px] flex items-end gap-[14px]",
              children: [jsx("span", {
                className: "text-[92px] font-medium leading-[0.85] tracking-[-0.03em] text-[#1957D7] tabular-nums",
                children: String(i + 1).padStart(2, "0")
              }), jsx("span", {
                className: "pb-[8px] text-[18px] font-medium",
                children: `of ${String(milestones.length).padStart(2, "0")} stages`
              })]
            })]
          }), jsx("div", {
            style: {
              left: 760 + wideStageInset
            },
            className: "absolute top-[90px] h-[740px] w-[792px] overflow-hidden rounded-[28px] bg-[#1957D7] text-[#FFFFFF]",
            children: [jsx("div", {
              className: "absolute inset-0 opacity-25",
              style: {
                backgroundImage: "radial-gradient(#FFFFFF 1.1px, transparent 1.5px)",
                backgroundSize: "20px 20px",
                WebkitMaskImage: "radial-gradient(ellipse 60% 70% at 100% 0%, #000, transparent 75%)",
                maskImage: "radial-gradient(ellipse 60% 70% at 100% 0%, #000, transparent 75%)"
              }
            }), jsx("div", {
              className: "absolute bottom-[60px] left-[150px] top-[70px] w-[2px] bg-[#FFFFFF]/25",
              children: jsx("div", {
                className: "w-full bg-[#FFFFFF]",
                style: {
                  height: `${100 * s}%`
                }
              })
            }), milestones.map((e, s) => {
              let r = n >= s - .02,
                a = s === i;
              return jsx("div", {
                className: "absolute left-[48px] right-[48px] flex gap-[46px]",
                style: {
                  top: 58 + 138 * s
                },
                children: [jsx("div", {
                  className: "w-[70px] pt-[2px] text-right font-['JetBrains_Mono',monospace] text-[12px] uppercase tracking-[0.06em]",
                  style: {
                    opacity: r ? 1 : .5
                  },
                  children: e.when
                }), jsx("span", {
                  className: "relative mt-[2px] flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-full transition-colors duration-500",
                  style: {
                    background: r ? "#FFFFFF" : "#8BB7FF",
                    marginLeft: -2
                  },
                  children: a && jsx("span", {
                    className: "absolute inset-[-6px] animate-ping rounded-full bg-[#FFFFFF]/40"
                  })
                }), jsx("div", {
                  className: "flex-1",
                  style: {
                    opacity: r ? 1 : .45,
                    transition: "opacity 500ms"
                  },
                  children: [jsx("div", {
                    className: "text-[30px] font-medium leading-[1] tracking-[-0.04em]",
                    children: e.title
                  }), jsx("p", {
                    className: "mt-[10px] w-[440px] text-[15px] leading-[1.55] text-[#FFFFFF]/85",
                    style: {
                      maxHeight: 80 * !!a,
                      opacity: +!!a,
                      overflow: "hidden",
                      transition: "max-height 600ms cubic-bezier(0.16,1,0.3,1), opacity 500ms"
                    },
                    children: e.text
                  })]
                })]
              }, e.title);
            })]
          })]
        });
      }
    });
  }
  function MobileProcess() {
    return jsx("div", {
      className: "px-[20px] py-[56px]",
      children: [jsx(Reveal, {
        children: [jsx(SectionLabel, {
          children: "Process"
        }), jsx("h2", {
          className: "mt-[12px] text-[36px] font-medium leading-[1.05] tracking-[-0.035em]",
          children: ["From first conversation", jsx("span", {
            className: "text-[#636363]",
            children: " to ongoing improvement."
          })]
        })]
      }), jsx("div", {
        className: "relative mt-[24px] overflow-hidden rounded-[22px] bg-[#1957D7] p-[22px] text-[#FFFFFF]",
        children: [jsx("div", {
          className: "absolute bottom-[30px] left-[29px] top-[30px] w-[2px] bg-[#FFFFFF]/40"
        }), milestones.map((e, s) => jsx(Reveal, {
          delay: 60 * s,
          className: "relative mb-[22px] flex gap-[16px] last:mb-0",
          children: [jsx("span", {
            className: "mt-[3px] h-[16px] w-[16px] shrink-0 rounded-full bg-[#FFFFFF]"
          }), jsx("div", {
            children: [jsx("div", {
              className: "font-['JetBrains_Mono',monospace] text-[11px] uppercase tracking-[0.06em] text-[#FFFFFF]/80",
              children: e.when
            }), jsx("div", {
              className: "mt-[4px] text-[22px] font-medium tracking-[-0.03em]",
              children: e.title
            }), jsx("p", {
              className: "mt-[6px] text-[14px] leading-[1.55] text-[#FFFFFF]/85",
              children: e.text
            })]
          })]
        }, e.title))]
      })]
    });
  }
  function Process() {
    return jsx(ResponsiveSection, {
      id: "process",
      desktop: jsx(DesktopProcess, {}),
      mobile: jsx(MobileProcess, {})
    });
  }
  Varrow.sections.Process = Process;
})();
