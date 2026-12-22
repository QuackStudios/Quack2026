/* Shared rendering and motion for the standalone Varrow sections. */
(function () {
  'use strict';

  const { jsx, useEffect, useRef, useState } = VarrowRuntime;
  const assets = new URL('./assets/', document.currentScript.src);
  const designWidth = 1600;
  const designHeight = 900;
  const mobileBreakpoint = 768;

  const readWidth = () => document.documentElement.clientWidth;
  const readHeight = () => window.innerHeight;
  const asset = filename => new URL(filename, assets).href;
  const clamp = value => Math.min(1, Math.max(0, value));
  const progressBetween = (value, start, end) => clamp((value - start) / (end - start));

  function useDimension(readDimension) {
    const [dimension, setDimension] = useState(readDimension);
    useEffect(() => {
      const resize = () => setDimension(readDimension());
      resize();
      window.addEventListener('resize', resize);
      return () => window.removeEventListener('resize', resize);
    }, [readDimension]);
    return dimension;
  }

  const useViewportWidth = () => useDimension(readWidth);
  const useViewportHeight = () => useDimension(readHeight);
  const useStageScale = () => Math.min(useViewportWidth() / designWidth, useViewportHeight() / designHeight);

  function useStageBounds() {
    const scale = useStageScale();
    const side = (useViewportWidth() / scale - designWidth) / 2;
    const edge = Math.max(0, (useViewportHeight() / scale - designHeight) / 2);
    return {
      L: -side,
      R: designWidth + side,
      T: -edge,
      B: designHeight + edge,
      W: designWidth + 2 * side,
      H: designHeight + 2 * edge,
    };
  }

  function useReducedMotion() {
    const [reduced, setReduced] = useState(false);
    useEffect(() => {
      const query = window.matchMedia('(prefers-reduced-motion: reduce)');
      const update = () => setReduced(query.matches);
      update();
      query.addEventListener('change', update);
      return () => query.removeEventListener('change', update);
    }, []);
    return reduced;
  }

  function useVisibility(threshold = 0.15) {
    const target = useRef(null);
    const [visible, setVisible] = useState(false);
    useEffect(() => {
      if (!target.current) return;
      const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold });
      observer.observe(target.current);
      return () => observer.disconnect();
    }, [threshold]);
    return [target, visible];
  }

  function useScrollProgress(distance) {
    const target = useRef(null);
    const travel = useRef(distance);
    const [progress, setProgress] = useState(0);
    travel.current = distance;

    useEffect(() => {
      const element = target.current;
      if (!element) return;

      let frame = 0;
      let current = -1;
      const readProgress = () => clamp(-element.getBoundingClientRect().top / travel.current);

      function tick() {
        frame = requestAnimationFrame(tick);
        const destination = readProgress();
        if (current < 0) {
          current = destination;
          setProgress(current);
        }
        const next = current + (destination - current) * 0.06;
        if (Math.abs(next - current) > 0.00005 || Math.abs(destination - current) > 0.00005) {
          current = Math.abs(destination - next) < 0.0002 ? destination : next;
          setProgress(current);
        }
      }

      // Each section runs its timeline only when it is on or near the screen.
      const observer = new IntersectionObserver(([entry]) => {
        cancelAnimationFrame(frame);
        if (entry.isIntersecting) tick();
        else {
          current = readProgress();
          setProgress(current);
        }
      }, { rootMargin: '200px 0px 200px 0px' });
      observer.observe(element);
      return () => {
        observer.disconnect();
        cancelAnimationFrame(frame);
      };
    }, []);

    return [target, progress];
  }

  function ResponsiveSection({ desktop, mobile, id, dark = false, breakpoint = mobileBreakpoint }) {
    const width = useViewportWidth();
    return jsx('section', {
      id,
      className: `relative w-full font-['Inter',sans-serif] antialiased ${dark ? 'text-[#FFFFFF]' : 'text-[#000000]'}`,
      children: width >= breakpoint ? desktop : mobile,
    });
  }

  function ScrollStage({ scrollLen, bg = 'transparent', stops = [], children }) {
    const scale = useStageScale();
    const width = useViewportWidth();
    const height = useViewportHeight();
    const distance = scrollLen * scale;
    const [target, progress] = useScrollProgress(distance);
    return jsx('div', {
      ref: target,
      className: 'relative w-full',
      style: { height: distance + height },
      children: [...stops.map(({ id, progress }) => jsx('span', {
        id,
        className: 'absolute left-0',
        'aria-hidden': true,
        style: { top: progress * distance },
      }, id)), jsx('div', {
        className: 'sticky top-0 w-full overflow-hidden',
        style: { height, background: typeof bg === 'function' ? bg(progress) : bg },
        children: jsx('div', {
          className: 'absolute',
          style: {
            left: (width - designWidth * scale) / 2,
            top: Math.max(0, (height - designHeight * scale) / 2),
            width: designWidth,
            height: designHeight,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          },
          children: children(progress),
        }),
      })],
    });
  }

  function Reveal({ children, delay = 0, className = '', style }) {
    const [target, visible] = useVisibility(0.08);
    const reduced = useReducedMotion();
    const easing = 'cubic-bezier(0.22,1,0.36,1)';
    const wait = delay * 1.5;
    const motion = reduced ? {} : {
      opacity: Number(visible),
      transform: visible ? 'none' : 'translateY(32px)',
      filter: visible ? 'none' : 'blur(6px)',
      transition: `opacity 2000ms ${easing} ${wait}ms, transform 2200ms ${easing} ${wait}ms, filter 2000ms ${easing} ${wait}ms`,
      willChange: 'opacity, transform, filter',
    };

    return jsx('div', { ref: target, className, style: { ...style, ...motion }, children });
  }

  function ArrowIcon({ className = '' }) {
    return jsx('svg', {
      viewBox: '0 0 16 16',
      fill: 'none',
      className,
      'aria-hidden': true,
      children: jsx('path', {
        d: 'M3 8h10M9 4l4 4-4 4',
        stroke: 'currentColor',
        strokeWidth: '1.6',
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }),
    });
  }

  const buttonColors = {
    dark: 'bg-[#000000] text-[#FFFFFF]',
    light: 'bg-[#FFFFFF] text-[#000000] ring-1 ring-inset ring-[#E1E1E1] hover:text-[#FFFFFF]',
    blue: 'bg-[#1957D7] text-[#FFFFFF]',
    white: 'bg-[#FFFFFF] text-[#000000] hover:text-[#FFFFFF]',
  };

  function Button({ children, variant = 'dark', href = '#', size = 'md', className = '' }) {
    const dimensions = size === 'sm' ? 'h-[40px] px-[18px] text-[14px]' : 'h-[54px] px-[26px] text-[16px]';
    const fill = variant === 'dark' || variant === 'white' ? 'bg-[#1957D7]' : 'bg-[#000000]';
    return jsx('a', {
      href,
      className: `group relative inline-flex items-center gap-[10px] overflow-hidden rounded-full font-medium tracking-[-0.01em] transition-[transform,box-shadow,color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-[3px] hover:shadow-[0_14px_34px_-12px_rgba(25,87,215,0.55)] active:scale-[0.97] ${buttonColors[variant]} ${dimensions} ${className}`,
      children: [
        jsx('span', {
          className: `absolute inset-0 origin-left scale-x-0 rounded-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100 ${fill}`,
        }),
        jsx('span', {
          className: 'relative block overflow-hidden',
          children: [
            jsx('span', {
              className: 'block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full',
              children,
            }),
            jsx('span', {
              'aria-hidden': true,
              className: 'absolute left-0 top-full block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full',
              children,
            }),
          ],
        }),
        jsx(ArrowIcon, { className: 'relative h-[16px] w-[16px] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-[3px] group-hover:-rotate-45' }),
      ],
    });
  }

  function SectionLabel({ children, className = '' }) {
    return jsx('span', {
      className: `font-['JetBrains_Mono',monospace] text-[12px] uppercase tracking-[0.08em] opacity-60 ${className}`,
      children,
    });
  }

  window.Varrow = {
    ...VarrowRuntime,
    sections: {},
    asset,
    useViewportWidth,
    useViewportHeight,
    useStageScale,
    useStageBounds,
    useReducedMotion,
    useVisibility,
    progressBetween,
    ResponsiveSection,
    ScrollStage,
    Reveal,
    ArrowIcon,
    Button,
    SectionLabel,
  };
}());
