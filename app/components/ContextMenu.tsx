import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { MAC_FONT } from "./DesktopIcon";

/**
 * A Mac-style right-click menu with one item, at the pointer. Clicking elsewhere or pressing Esc closes it.
 * It's drawn on the page body, so windows can't clip it.
 */
export function ContextMenu({
  x,
  y,
  label,
  onChoose,
  onClose,
}: {
  x: number;
  y: number;
  label: string;
  onChoose: () => void;
  onClose: () => void;
}) {
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointer = (e: Event) => {
      if (!menu.current?.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation(); // Esc closes only the menu, not the window behind it.
      onClose();
    };
    // Capture, so these run before anything on the page can stop the event.
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("pointerdown", onPointer, true);
    window.addEventListener("blur", onClose);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("pointerdown", onPointer, true);
      window.removeEventListener("blur", onClose);
    };
  }, [onClose]);

  return createPortal(
    <div
      ref={menu}
      role="menu"
      // Keep the menu on screen near the right and bottom edges.
      style={{ left: Math.min(x, window.innerWidth - 200), top: Math.min(y, window.innerHeight - 44) }}
      onContextMenu={(e) => e.preventDefault()}
      onClick={(e) => e.stopPropagation()}
      className={`fixed z-[1000] w-48 rounded-xl border border-white/20 bg-[#2c2c2e]/55 p-1 text-[13px] text-neutral-100 shadow-xl backdrop-blur-2xl backdrop-saturate-150 ${MAC_FONT}`}
    >
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          onClose();
          onChoose();
        }}
        className="block w-full cursor-default rounded-lg px-2 py-0.5 text-left hover:bg-accent"
      >
        {label}
      </button>
    </div>,
    document.body,
  );
}
