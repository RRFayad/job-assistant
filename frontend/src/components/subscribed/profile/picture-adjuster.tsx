"use client";

import {
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

import type { PictureAdjustment } from "@/types/profile";
import { tw } from "@/lib/utils";

import {
  picturePreviewStyle,
  useImageNaturalSize,
} from "./picture-crop-preview";

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.1;
// The frame's own rendered size — used only to scale drag sensitivity, not
// to compute the actual crop (that's the backend's job, from the real
// image and the template's real picture-frame size).
const PREVIEW_SIZE_PX = 160;

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

type PictureAdjusterProps = {
  picture: string;
  adjustment: PictureAdjustment;
  onChange: (adjustment: PictureAdjustment) => void;
};

const styles = {
  wrapper: tw("space-y-2.5"),
  previewFrame: tw(
    "relative mx-auto size-40 cursor-grab touch-none overflow-hidden rounded-full border-2 border-border bg-muted active:cursor-grabbing",
  ),
  previewImg: tw("size-full bg-no-repeat select-none"),
  zoomRow: tw("flex items-center gap-2"),
  zoomLabel: tw("text-xs font-medium text-muted-foreground"),
  zoomSlider: tw("flex-1"),
  hint: tw("text-center text-[11px] text-muted-foreground"),
};

export const PictureAdjuster = ({
  picture,
  adjustment,
  onChange,
}: PictureAdjusterProps) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const natural = useImageNaturalSize(picture);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    frameRef.current?.setPointerCapture?.(e.pointerId);
    setDragging(true);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    // Panning range shrinks as zoom increases (less room to move within a
    // more tightly cropped window), so sensitivity scales with it to keep
    // the drag feeling consistent at any zoom level.
    const sensitivity = 2 / (PREVIEW_SIZE_PX * adjustment.zoom);
    // Subtracted, not added: offsetX/Y increasing reveals more of the
    // image's right/bottom (see cropAndResizePicture), but dragging the
    // photo itself should move it WITH the cursor — drag right and the
    // photo slides right, bringing its left side into view.
    onChange({
      ...adjustment,
      offsetX: clamp(adjustment.offsetX - e.movementX * sensitivity, -1, 1),
      offsetY: clamp(adjustment.offsetY - e.movementY * sensitivity, -1, 1),
    });
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    frameRef.current?.releasePointerCapture?.(e.pointerId);
    setDragging(false);
  };

  return (
    <div className={styles.wrapper}>
      <div
        ref={frameRef}
        className={styles.previewFrame}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        {/* A background-image, not an <img>: picturePreviewStyle's
            background-size/position need to react to the source image's
            real pixel dimensions per-axis, which object-fit/object-position
            can't do once a separate zoom transform is layered on top (see
            picture-crop-preview.ts). */}
        <div
          role="img"
          aria-label="Photo preview"
          className={styles.previewImg}
          style={{
            backgroundImage: `url(${picture})`,
            ...(natural
              ? picturePreviewStyle(natural, adjustment)
              : { backgroundSize: "cover", backgroundPosition: "center" }),
          }}
        />
      </div>
      <div className={styles.zoomRow}>
        <span className={styles.zoomLabel}>Zoom</span>
        <input
          type="range"
          aria-label="Zoom"
          className={styles.zoomSlider}
          min={MIN_ZOOM}
          max={MAX_ZOOM}
          step={ZOOM_STEP}
          value={adjustment.zoom}
          onChange={(e) =>
            onChange({ ...adjustment, zoom: Number(e.target.value) })
          }
        />
      </div>
      <p className={styles.hint}>Drag the photo to reposition it</p>
    </div>
  );
};
