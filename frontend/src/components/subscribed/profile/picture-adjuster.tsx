"use client";

import {
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

import type { PictureAdjustment } from "@/types/profile";
import { tw } from "@/lib/utils";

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
  previewImg: tw("size-full object-cover select-none"),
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

  const objectPosition = `${50 + adjustment.offsetX * 50}% ${50 + adjustment.offsetY * 50}%`;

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
    onChange({
      ...adjustment,
      offsetX: clamp(adjustment.offsetX + e.movementX * sensitivity, -1, 1),
      offsetY: clamp(adjustment.offsetY + e.movementY * sensitivity, -1, 1),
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
        {/* A drag-to-pan preview of a local data URL — next/image's
            optimization doesn't apply here, and object-position/transform
            need a plain img. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={picture}
          alt=""
          draggable={false}
          className={styles.previewImg}
          style={{ objectPosition, transform: `scale(${adjustment.zoom})` }}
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
