import { useEffect } from "react";

/**
 * An interactive 3D model (a .glb file) that visitors can drag to turn and look at from any angle. It's
 * Google's <model-viewer> web component (https://modelviewer.dev), loaded only in the browser since it
 * needs WebGL; the server renders the empty element, and it comes to life once the script loads.
 *
 * Settings:
 *   orientation    - turns the model itself; 90deg pitch stands KiCad's flat board upright, facing you
 *   camera-orbit   - the starting angle: spin around, tilt down from straight above, distance (100% is
 *                    just far enough that the model never gets cut off, whichever way it's turned)
 *   auto-rotate    - spins as soon as the model loads, at rotation-per-second (12deg, a full turn in 30s);
 *                    after someone drags it, it resumes spinning once they let go (auto-rotate-delay: 0)
 *   disable-zoom   - so scrolling the page over the model scrolls the page instead of zooming
 *   touch-action   - on phones, vertical swipes scroll the page; sideways drags turn the model
 */
export function ModelViewer({
  src,
  alt,
  className,
  distance = 100,
}: {
  src: string;
  alt: string;
  className?: string;
  /** Camera distance as a % (see camera-orbit above); raise it to zoom out if a model is cut off. */
  distance?: number;
}) {
  useEffect(() => {
    import("@google/model-viewer");
  }, []);

  return (
    <model-viewer
      src={src}
      alt={alt}
      class={className}
      camera-controls
      auto-rotate
      rotation-per-second="12deg"
      auto-rotate-delay="0"
      orientation="0deg 90deg 0deg"
      disable-zoom
      touch-action="pan-y"
      interaction-prompt="none"
      camera-orbit={`0deg 85deg ${distance}%`}
      environment-image="neutral"
      exposure="1"
      shadow-intensity="0"
      style={{ backgroundColor: "transparent" }}
    >
      {/* Hides model-viewer's built-in loading bar, which would show as a gray line across the top. */}
      <div slot="progress-bar" />
    </model-viewer>
  );
}

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "model-viewer": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        src: string;
        alt: string;
        class?: string;
        "camera-controls"?: boolean;
        "auto-rotate"?: boolean;
        "rotation-per-second"?: string;
        "auto-rotate-delay"?: string;
        orientation?: string;
        "disable-zoom"?: boolean;
        "touch-action"?: string;
        "interaction-prompt"?: string;
        "camera-orbit"?: string;
        "environment-image"?: string;
        exposure?: string;
        "shadow-intensity"?: string;
      };
    }
  }
}
