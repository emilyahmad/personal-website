import { useLayoutEffect, useRef } from "react";

/** Logo width and height, in pixels; must match the size-10 class below. */
const SIZE = 40;
/** How fast they drift, in pixels per second. */
const SPEED = [14, 26];

/**
 * Faded logos drifting slowly around the box and bouncing off its edges. With reduced motion they sit still,
 * spread out in rows.
 */
export function BouncingLogos({ logos, className = "" }: { logos: { name: string; src: string }[]; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLImageElement | null)[]>([]);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    let width = el.clientWidth;
    let height = el.clientHeight;
    const random = (min: number, max: number) => min + Math.random() * (max - min);

    const dots = logos.map(() => {
      const angle = random(0, Math.PI * 2);
      const speed = random(SPEED[0], SPEED[1]);
      return {
        x: random(0, Math.max(0, width - SIZE)),
        y: random(0, Math.max(0, height - SIZE)),
        vx: Math.cos(angle) * speed || speed,
        vy: Math.sin(angle) * speed || speed,
      };
    });
    const draw = () =>
      dots.forEach((d, i) => {
        const img = items.current[i];
        if (img) img.style.transform = `translate(${d.x}px, ${d.y}px)`;
      });

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const step = SIZE + 12;
      const perRow = Math.max(1, Math.floor((width + 12) / step));
      dots.forEach((d, i) => ((d.x = (i % perRow) * step), (d.y = Math.floor(i / perRow) * step)));
      draw();
      return;
    }

    const watch = new ResizeObserver(() => {
      width = el.clientWidth;
      height = el.clientHeight;
    });
    watch.observe(el);

    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      // Long gaps (a hidden tab) shouldn't make them jump.
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      for (const d of dots) {
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        const maxX = Math.max(0, width - SIZE);
        const maxY = Math.max(0, height - SIZE);
        if (d.x < 0 || d.x > maxX) {
          d.x = Math.max(0, Math.min(d.x, maxX));
          d.vx = -d.vx;
        }
        if (d.y < 0 || d.y > maxY) {
          d.y = Math.max(0, Math.min(d.y, maxY));
          d.vy = -d.vy;
        }
      }
      draw();
      frame = requestAnimationFrame(tick);
    });
    draw();
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
    };
  }, [logos]);

  return (
    <div
      ref={box}
      role="img"
      aria-label={`Languages and tools: ${logos.map((logo) => logo.name).join(", ")}`}
      className={`pointer-events-none overflow-hidden ${className}`}
    >
      {logos.map((logo, i) => (
        <img
          key={logo.name}
          ref={(img) => void (items.current[i] = img)}
          src={logo.src}
          alt=""
          className="absolute top-0 left-0 size-10 object-contain opacity-35 will-change-transform"
        />
      ))}
    </div>
  );
}
