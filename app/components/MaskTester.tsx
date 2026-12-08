import { MASK_FONTS, type MaskFont } from "./VideoMask";

/** Dev-server-only buttons under the video for trying out the mask's font, each labelled in its own font. */
export function MaskTester({ font, onChange }: { font: MaskFont; onChange: (font: MaskFont) => void }) {
  return (
    <div className="absolute inset-x-0 top-full mt-3 flex flex-wrap justify-center gap-2 pb-3 text-lg">
      {MASK_FONTS.map((option) => (
        <button
          key={option.name}
          type="button"
          aria-pressed={font === option}
          onClick={() => onChange(option)}
          style={{ fontFamily: option.family, fontWeight: option.weight }}
          className="cursor-pointer border border-neutral-300 px-3 py-1 aria-pressed:border-black aria-pressed:bg-black aria-pressed:text-white"
        >
          {option.name}
        </button>
      ))}
    </div>
  );
}
