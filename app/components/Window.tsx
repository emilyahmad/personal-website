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
function reachable(x: number, y: number, short: boolean) {
  const { w, h } = size(short);
  const maxX = (window.innerWidth + w) / 2 - 120;
  const top = (window.innerHeight - h) / 2;
  return { x: Math.max(-maxX, Math.min(x, maxX)), y: Math.max(-top, Math.min(y, window.innerHeight - 48 - top)) };
}

export type WindowProps = {
  /** Whether this is the front window. */
  active: boolean;
  /** Stacking order; higher is nearer the front. */
  z: number;
  onFocus: () => void;
  onClose: () => void;
};

/**
 * A Mac window (on phones it fills the screen, or half of it if `short`): drag it by its title bar, click it to bring it to the front, red button or Esc to close,
 * green button (or double-click the title bar) to fill the screen.
 */
export function Window({
  title,
  toolbar,
  children,
  start = 0,
  short = false,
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
}) {
  // New windows step down and right, starting over before they'd leave the screen. (Windows only render in
  // the browser, after a click, so `window` is there.)
  const [offset, setOffset] = useState(() => {
    const { w, h } = size(short);
    const room = Math.max(1, Math.min((window.innerWidth - w) / 2, (window.innerHeight - h) / 2));
    return { x: start % room, y: start % room };
  });
  const [full, setFull] = useState(false);
  const grab = useRef<{ x: number; y: number } | null>(null);

  // Bring the window back if the screen shrinks or a phone is turned.
  useEffect(() => {
    const onResize = () => setOffset((o) => reachable(o.x, o.y, short));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [short]);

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
      role="dialog"
      aria-label={title}
      onPointerDown={onFocus}
      onClick={(e) => e.stopPropagation()}
      style={{ "--x": `${offset.x}px`, "--y": `${offset.y}px`, zIndex: z } as React.CSSProperties}
      className={`animate-window-open absolute flex overflow-hidden rounded-xl bg-[#1e1e1e] text-neutral-100 ring-1 ring-white/20 [color-scheme:dark] ${
        full
          ? "inset-2"
          : `sm:w-[min(720px,calc(100vw-2rem))] sm:[translate:var(--x)_var(--y)] ${
              short
                ? "max-sm:inset-x-2 max-sm:h-[50svh] sm:h-[min(360px,calc(100svh-2rem))] lg:h-[min(500px,calc(100svh-2rem))]"
                : "max-sm:inset-2 sm:h-[min(500px,calc(100svh-2rem))]"
            }`
      } ${active ? "shadow-2xl" : "shadow-lg"} ${MAC_FONT}`}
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
            if (grab.current) setOffset(reachable(e.clientX - grab.current.x, e.clientY - grab.current.y, short));
          }}
          onPointerUp={() => (grab.current = null)}
          onDoubleClick={(e) => {
            if (!(e.target as HTMLElement).closest("button")) setFull(!full);
          }}
          className="flex h-12 shrink-0 touch-none items-center gap-2 border-b border-black/60 bg-[#2d2d2f] px-3 select-none"
        >
          <div className="mr-2 flex gap-2">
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
    </div>
  );
}
