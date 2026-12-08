import { useEffect, useState } from "react";

/** Google Fonts the mask can use. */
const FONTS = [
  { name: "Anton", weight: 400 },
  { name: "Oswald", weight: 700 },
  { name: "League Gothic", weight: 400 },
  { name: "Antonio", weight: 700 },
  { name: "Fjalla One", weight: 400 },
  { name: "Big Shoulders Display", weight: 900 },
  { name: "Six Caps", weight: 400 },
  { name: "Teko", weight: 700 },
  { name: "Pathway Gothic One", weight: 400 },
  { name: "Barlow Condensed", weight: 900 },
  { name: "Saira Extra Condensed", weight: 900 },
  { name: "Staatliches", weight: 400 },
  { name: "Passion One", weight: 900 },
  { name: "Dela Gothic One", weight: 400 },
  { name: "Bowlby One", weight: 400 },
  { name: "Black Ops One", weight: 400 },
  { name: "Rammetto One", weight: 400 },
  { name: "Bungee Inline", weight: 400 },
  { name: "Climate Crisis", weight: 400 },
  { name: "Rubik Wet Paint", weight: 400 },
  { name: "Yeseva One", weight: 400 },
  { name: "Cinzel Decorative", weight: 900 },
  { name: "Limelight", weight: 400 },
  { name: "Sigmar", weight: 400 },
];

export const MASK_FONTS = FONTS.map(({ name, weight }) => ({ name, weight, family: `"${name}", sans-serif` }));

export type MaskFont = (typeof MASK_FONTS)[number];

/** The stylesheet that provides those fonts (the browser only downloads the ones actually shown). */
export const MASK_FONTS_URL = `https://fonts.googleapis.com/css2?${FONTS.map(
  ({ name, weight }) => `family=${name.replaceAll(" ", "+")}${weight === 400 ? "" : `:wght@${weight}`}`,
).join("&")}&display=swap`;

const TEXT = "EMILY";

/**
 * A white sheet with black lettering, laid over the video with mix-blend-screen: screen keeps white as
 * white and turns black into whatever is underneath, so the video shows only through the letters. (An SVG
 * used this way can use the page's web fonts; a CSS mask-image can't.) It overhangs by 1px so no sliver of
 * video shows at the edges.
 */
export function VideoMask({ font }: { font: MaskFont }) {
  const { family, weight } = font;
  // Size and baseline that fit the word in the box without distorting the font. These starting values suit
  // the default font (and are what the server renders); the effect below measures the real letters.
  const [fit, setFit] = useState({ size: 520, y: 620 });

  useEffect(() => {
    let stale = false;
    const css = `${weight} 600px ${family}`;
    function measure() {
      const context = document.createElement("canvas").getContext("2d");
      if (stale || !context) return;
      context.font = css;
      const box = context.measureText(TEXT);
      const ascent = box.actualBoundingBoxAscent;
      const height = ascent + box.actualBoundingBoxDescent;
      const scale = Math.min(1560 / box.width, 860 / height);
      setFit({ size: 600 * scale, y: 450 + (ascent - height / 2) * scale });
    }
    // Measure once the font has loaded; if it can't load, measure the fallback.
    document.fonts.load(css, TEXT).then(measure, measure);
    return () => {
      stale = true;
    };
  }, [family, weight]);

  return (
    <svg
      aria-hidden="true"
      className="absolute -inset-px h-[calc(100%+2px)] w-[calc(100%+2px)] mix-blend-screen"
      viewBox="0 0 1600 900"
      preserveAspectRatio="none"
    >
      <rect width="1600" height="900" fill="white" />
      <text x="800" y={fit.y} textAnchor="middle" fontFamily={family} fontSize={fit.size} fontWeight={weight}>
        {TEXT}
      </text>
    </svg>
  );
}
