import { useEffect, useRef, useState } from "react";
import { MAC_FONT } from "./DesktopIcon";

/** The window's size on anything wider than a phone; must match its w-[...] and h-[...] classes below. */
const size = (short: boolean) => ({
  w: Math.min(720, window.innerWidth - 32),
  h: Math.min(short && window.innerWidth < 1024 ? 360 : 500, window.innerHeight - 32),
});

/**
 * Keeps a window reachable: `x` and `y` are its distance from the center of the screen. Its title bar can't
 * go above or below the screen, and some of it always stays in from the sides.
 */
function reachable(x: number, y: number, { w, h }: { w: number; h: number }) {
  const maxX = (window.innerWidth + w) / 2 - 120;
  const top = (window.innerHeight - h) / 2;
  return { x: Math.max(-maxX, Math.min(x, maxX)), y: Math.max(-top, Math.min(y, window.innerHeight - 48 - top)) };
}

/** The corners that can be pulled to resize; x and y say which way is outward. */
const CORNERS = [
  { x: -1, y: -1, className: "top-0 left-0 cursor-nwse-resize" },
  { x: 1, y: -1, className: "top-0 right-0 cursor-nesw-resize" },
  { x: -1, y: 1, className: "bottom-0 left-0 cursor-nesw-resize" },
  { x: 1, y: 1, className: "right-0 bottom-0 cursor-nwse-resize" },
];

export type WindowProps = {
  /** Whether this is the front window. */
  active: boolean;
  /** Stacking order; higher is nearer the front. */
  z: number;
  onFocus: () => void;
  onClose: () => void;
};

/**
 * A Mac window (on phones it is as tall as its content, up to 80% of the screen, centered): drag it by its title bar, pull a corner to resize it, click it to bring it to the front, red button or Esc to close,
 * green button (or double-click the title bar) to fill the screen.
 */
export function Window({
  title,
  toolbar,
  children,
  start = 0,
  short = false,
  fit = false,
  tall = false,
  active,
  z,
  onFocus,
  onClose,
}: WindowProps & {
  title: string;
  toolbar?: React.ReactNode;
  children: React.ReactNode;
  /** How far down and right of center it opens, so windows don't hide each other. */
  start?: number;
  /** Less tall on phones and tablets; for folders, which have little in them. */
  short?: boolean;
  /** On wider screens, opens as tall as its content (up to the screen) instead of a fixed height; for content that doesn't need to fill the window. */
  fit?: boolean;
  /** On wider screens, opens taller than usual (up to the screen). */
  tall?: boolean;
}) {
  // New windows step down and right, starting over before they'd leave the screen. (Windows only render in
  // the browser, after a click, so `window` is there.)
  const [offset, setOffset] = useState(() => {
    const { w, h } = size(short);
    const room = Math.max(1, Math.min((window.innerWidth - w) / 2, (window.innerHeight - h) / 2));
    return { x: start % room, y: start % room };
  });
  const [full, setFull] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  // The window's real size, which for `fit` windows depends on the content.
  const current = () => (frame.current ? { w: frame.current.offsetWidth, h: frame.current.offsetHeight } : (box ?? size(short)));
  const grab = useRef<{ x: number; y: number } | null>(null);
  // The size after a corner has been pulled; until then the classes below decide it.
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const pull = useRef<{ x: number; y: number; w: number; h: number; from: typeof offset } | null>(null);

  // Bring the window back if the screen shrinks or a phone is turned.
  useEffect(() => {
    const onResize = () => {
      // Phone windows have a fixed size.
      if (window.innerWidth < 640) setBox(null);
      setOffset((o) => reachable(o.x, o.y, current()));
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [short, box]);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, onClose]);

  // The ::before gives each button a bigger target for fingers than the dot itself.
  const light = (color: string) => `relative size-3 rounded-full before:absolute before:-inset-1 ${active ? color : "bg-neutral-600"}`;

  return (
    <div
      ref={frame}
      role="dialog"
      aria-label={title}
      onPointerDown={onFocus}
      onClick={(e) => e.stopPropagation()}
      style={
        {
          "--x": `${offset.x}px`,
          "--y": `${offset.y}px`,
          zIndex: z,
          ...(box && !full && { width: box.w, height: box.h }),
        } as React.CSSProperties
      }
      className={`animate-window-open absolute flex overflow-hidden rounded-3xl bg-[#1e1e1e]/60 text-neutral-100 ring-1 ring-white/20 backdrop-blur-2xl backdrop-saturate-150 [box-shadow:inset_0_1px_0_rgb(255_255_255/0.25),0_25px_50px_-12px_rgb(0_0_0/0.5)] [color-scheme:dark] ${
        full
          ? "inset-2"
          : `max-sm:inset-x-2 max-sm:top-1/2 max-sm:max-h-[80svh] max-sm:-translate-y-1/2 sm:w-[min(720px,calc(100vw-2rem))] sm:[translate:var(--x)_var(--y)] ${
              short
                ? "sm:h-[min(360px,calc(100svh-2rem))] lg:h-[min(500px,calc(100svh-2rem))]"
                : tall
                  ? "sm:h-[min(620px,calc(100svh-2rem))]"
                  : fit
                  ? "sm:max-h-[calc(100svh-2rem)]"
                  : "sm:h-[min(500px,calc(100svh-2rem))]"
            }`
      } ${MAC_FONT}`}
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <header
          onPointerDown={(e) => {
            // Phone windows fill the screen, so there is nowhere to drag them.
            if (full || window.innerWidth < 640 || (e.target as HTMLElement).closest("button")) return;
            grab.current = { x: e.clientX - offset.x, y: e.clientY - offset.y };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (grab.current) setOffset(reachable(e.clientX - grab.current.x, e.clientY - grab.current.y, current()));
          }}
          onPointerUp={() => (grab.current = null)}
          onDoubleClick={(e) => {
            if (!(e.target as HTMLElement).closest("button")) setFull(!full);
          }}
          className="flex h-12 shrink-0 touch-none items-center gap-2 border-b border-white/10 bg-white/5 px-4 select-none"
        >
          <div className="relative z-10 mr-2 flex gap-2">
            <button type="button" aria-label="Close" onClick={onClose} className={light("bg-[#ff5f57]")} />
            {/* Minimize looks enabled but does nothing. */}
            <button type="button" aria-label="Minimize" className={light("bg-[#febc2e]")} />
            <button type="button" aria-label="Full screen" onClick={() => setFull(!full)} className={light("bg-[#28c840]")} />
          </div>
          {toolbar}
          <h2 className="truncate text-[15px] font-semibold">{title}</h2>
        </header>
        {children}
      </div>
      {!full &&
        CORNERS.map((corner) => (
          <div
            key={corner.className}
            aria-hidden="true"
            className={`absolute size-5 touch-none max-sm:hidden ${corner.className}`}
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              e.preventDefault(); // Otherwise dragging highlights text.
              const { offsetWidth: w, offsetHeight: h } = e.currentTarget.parentElement!;
              pull.current = { x: e.clientX, y: e.clientY, w, h, from: offset };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!pull.current) return;
              const { x, y, w, h, from } = pull.current;
              const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max));
              const width = clamp(w + corner.x * (e.clientX - x), 320, window.innerWidth - 16);
              const height = clamp(h + corner.y * (e.clientY - y), 200, window.innerHeight - 16);
              setBox({ w: width, h: height });
              // The window is placed by its center, so move that by half to keep the opposite corner still.
              setOffset({ x: from.x + (corner.x * (width - w)) / 2, y: from.y + (corner.y * (height - h)) / 2 });
            }}
            onPointerUp={() => (pull.current = null)}
            onPointerCancel={() => (pull.current = null)}
          />
        ))}
    </div>
  );
}
