import { useEffect, useRef, useState } from "react";
import { addUndo, forgetUndos } from "../undo";
import { ContextMenu } from "./ContextMenu";

/** The font Finder uses (Apple devices have it; others fall back to their own sans-serif). */
export const MAC_FONT = "font-[-apple-system,BlinkMacSystemFont,sans-serif]";

// The plaid folder, shrunk from media/folder-design.png. It sits in the same 128x104 box as the file icon.
function Folder({ className }: { className: string }) {
  return <img src="/images/folder.png" alt="" draggable={false} className={`aspect-[128/104] object-contain ${className}`} />;
}

function PinkFolder({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 128 104" className={className}>
      {/* Back panel with the tab, then the front panel over it. */}
      <path
        d="M4 14c0-5 4-9 9-9h30c4 0 6 1 9 4l4 4c2 2 4 3 7 3h52c5 0 9 4 9 9v66c0 5-4 9-9 9H13c-5 0-9-4-9-9z"
        fill="#e55c97"
      />
      <rect x="4" y="27" width="120" height="73" rx="9" fill="#ff8cbd" />
      <path d="M13 28h102" stroke="#ffd3e6" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function Document({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 128 104" className={className}>
      <path d="M30 3h48l22 22v76H30z" fill="#e8e8e8" stroke="#9a9a9a" strokeWidth="2" />
      <path d="M78 3v22h22" fill="#ececec" stroke="#c4c4c4" strokeWidth="2" />
      <path d="M42 42h46M42 54h46M42 66h34" stroke="#bbb" strokeWidth="3" />
    </svg>
  );
}

/**
 * A folder or file that behaves like one on a Mac: one click selects it, a double click (or Enter) opens it.
 * Touch screens have no double click, so there one tap opens it.
 */
export function DesktopIcon({
  label,
  date,
  file,
  pink,
  selected,
  onSelect,
  onOpen,
  onOpenInNewWindow,
  onDesktop,
}: {
  label: string;
  /** A small grey line under the name, as Finder shows item info. */
  date?: string;
  file?: boolean;
  /** A folder in plain pink instead of plaid. */
  pink?: boolean;
  selected: boolean;
  onSelect: () => void;
  onOpen: () => void;
  /** Given for folders: right-clicking then offers to open it in a new window. */
  onOpenInNewWindow?: () => void;
  /** On the wallpaper the icon is bigger and its label white; inside a window the label is dark. */
  onDesktop?: boolean;
}) {
  const Icon = file ? Document : pink ? PinkFolder : Folder;
  // Icons can be dragged around. The position lasts until the icon is closed or the page reloaded.
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; box: DOMRect; from: typeof offset } | null>(null);
  const dragged = useRef(false);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const owner = useRef({}).current;
  useEffect(() => () => forgetUndos(owner), [owner]);
  const endDrag = () => {
    if (drag.current && dragged.current) {
      const { from } = drag.current;
      addUndo(owner, () => setOffset(from));
    }
    drag.current = null;
  };
  return (
    <>
    <button
      onContextMenu={(e) => {
        if (!onOpenInNewWindow) return;
        e.preventDefault();
        onSelect();
        setMenu({ x: e.clientX, y: e.clientY });
      }}
      type="button"
      aria-pressed={selected}
      style={{ translate: `${offset.x}px ${offset.y}px` }}
      onPointerDown={(e) => {
        dragged.current = false;
        // Inside a window, a finger swipe scrolls instead.
        if (e.button !== 0 || (!onDesktop && e.pointerType === "touch")) return;
        drag.current = { x: e.clientX, y: e.clientY, box: e.currentTarget.getBoundingClientRect(), from: offset };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        const { x, y, box, from } = drag.current;
        let dx = e.clientX - x;
        let dy = e.clientY - y;
        // A few pixels of wobble is still a click.
        if (!dragged.current && Math.hypot(dx, dy) < 4) return;
        dragged.current = true;
        onSelect();
        // Keep the icon on screen.
        dx = Math.max(-box.left, Math.min(dx, window.innerWidth - box.right));
        dy = Math.max(-box.top, Math.min(dy, window.innerHeight - box.bottom));
        setOffset({ x: from.x + dx, y: from.y + dy });
      }}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onClick={(e) => {
        e.stopPropagation(); // A click that reaches the background clears the selection.
        onSelect();
        // Letting go after a drag isn't a tap.
        if (dragged.current && e.detail !== 0) return;
        // detail is 0 for the keyboard.
        if (e.detail === 0 || window.matchMedia("(pointer: coarse)").matches) onOpen();
      }}
      onDoubleClick={onOpen}
      className={`flex cursor-default flex-col aria-pressed:outline-none items-center gap-0.5 select-none ${onDesktop ? "touch-none" : "w-full"} ${MAC_FONT}`}
    >
      <span className={`rounded-md p-1 ${selected ? "bg-white/15" : ""}`}>
        <Icon className={onDesktop ? "w-24" : "w-16"} />
      </span>
      <span
        className={`max-w-full rounded px-1 text-center text-[12px] sm:text-[13px] leading-tight font-medium break-words ${
          selected
            ? "bg-accent text-white"
            : onDesktop
              ? "text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.7)]"
              : "text-neutral-100"
        }`}
      >
        {label}
      </span>
      {date && <span className="text-[11px] text-neutral-400">{date}</span>}
    </button>
    {menu && onOpenInNewWindow && (
      <ContextMenu {...menu} label="Open in New Window" onChoose={onOpenInNewWindow} onClose={() => setMenu(null)} />
    )}
    </>
  );
}
