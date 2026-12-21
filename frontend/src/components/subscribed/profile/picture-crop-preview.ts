import { useEffect, useState } from "react";

import type { PictureAdjustment } from "@/types/profile";

export type NaturalSize = { width: number; height: number };

// Loads a data URL off-DOM just to read its real pixel dimensions, which
// picturePreviewStyle needs and a CSS object-fit calculation can't give us
// (it reacts to the box, not the source image's own aspect ratio). Re-runs
// whenever the picture itself changes; null while loading or absent.
export const useImageNaturalSize = (src: string | null): NaturalSize | null => {
  const [size, setSize] = useState<NaturalSize | null>(null);

  useEffect(() => {
    if (!src) return;

    let cancelled = false;
    const image = new Image();
    image.onload = () => {
      if (!cancelled) {
        setSize({ width: image.naturalWidth, height: image.naturalHeight });
      }
    };
    image.src = src;

    return () => {
      cancelled = true;
    };
  }, [src]);

  // Derived, not stored: `size` is only ever set from a load that matched a
  // non-null src, so a plain null src returns null here directly, without
  // needing a setState call (synchronous or otherwise) to clear stale state.
  return src ? size : null;
};

// Mirrors cropAndResizePicture's crop math exactly (backend/src/profile/
// docx-export/images.ts) so the live preview shows the same region the
// exported .docx will, instead of only approximating it. Assumes a ~1:1
// target frame — the real export template's picture placeholder is 1252946
// x 1264285 EMU (ratio ~0.991), close enough that the difference is
// sub-pixel at preview sizes.
//
// CSS's object-fit:cover + object-position can't do this on its own: a
// `transform: scale()` bolted on afterward to "zoom" just magnifies the
// already-fitted image around the box center — it can't create new
// panning room on the axis that had none at zoom 1 (which the backend's
// crop window does gain as zoom increases, by shrinking the window on
// BOTH axes). Computing background-size/position straight from the crop
// math sidesteps that mismatch entirely.
export const picturePreviewStyle = (
  natural: NaturalSize,
  adjustment: PictureAdjustment,
): { backgroundSize: string; backgroundPosition: string } => {
  const baseCrop = Math.min(natural.width, natural.height);
  const cropSize = baseCrop / adjustment.zoom;

  const sizeX = (natural.width / cropSize) * 100;
  const sizeY = (natural.height / cropSize) * 100;
  const posX = 50 + adjustment.offsetX * 50;
  const posY = 50 + adjustment.offsetY * 50;

  return {
    backgroundSize: `${sizeX}% ${sizeY}%`,
    backgroundPosition: `${posX}% ${posY}%`,
  };
};
