// Ported from the Python docx-service sidecar's _decode_picture_data_url and
// _crop_and_resize_picture (see ADR-0010) — sharp replaces Pillow for the
// crop/resize/encode.
import type { PictureAdjustment } from "@app/shared/schemas";
import sharp from "sharp";

const PICTURE_DATA_URL_RE = /^data:image\/[^;]+;base64,(?<data>[\s\S]+)$/;
const PICTURE_EXPORT_DPI = 300;
const EMU_PER_INCH = 914400;

export const decodePictureDataUrl = (dataUrl: string): Buffer => {
  const match = PICTURE_DATA_URL_RE.exec(dataUrl);
  if (!match?.groups?.data) {
    throw new Error("Unsupported picture data URL");
  }
  return Buffer.from(match.groups.data, "base64");
};

// Crops to the picture frame's exact aspect ratio — centered and at the
// tightest fit ("no letterboxing") when adjustment is the default
// { zoom: 1, offsetX: 0, offsetY: 0 }, identical to the plain center-crop
// this always did before adjustments existed. A higher zoom shrinks the
// crop window further (around the same aspect ratio); offsetX/offsetY then
// pan that smaller window within the remaining room, as a fraction of how
// far it can move before running off the source image's edge. Resizes to
// print resolution after cropping, so the frame is filled edge to edge
// with no stretching or distortion.
export const cropAndResizePicture = async (
  imageBytes: Buffer,
  targetCx: number,
  targetCy: number,
  adjustment: PictureAdjustment,
): Promise<Buffer> => {
  const targetRatio = targetCx / targetCy;

  const { width, height } = await sharp(imageBytes).metadata();
  if (!width || !height) {
    throw new Error("Unable to read image dimensions");
  }
  const currentRatio = width / height;

  const baseCropWidth =
    currentRatio > targetRatio ? height * targetRatio : width;
  const baseCropHeight =
    currentRatio > targetRatio ? height : width / targetRatio;

  const cropWidth = Math.round(baseCropWidth / adjustment.zoom);
  const cropHeight = Math.round(baseCropHeight / adjustment.zoom);

  const maxLeft = width - cropWidth;
  const maxTop = height - cropHeight;
  const left = Math.floor((maxLeft / 2) * (1 + adjustment.offsetX));
  const top = Math.floor((maxTop / 2) * (1 + adjustment.offsetY));

  // flatten, not removeAlpha: a transparent source (e.g. a pre-masked
  // circular photo) has undefined RGB under its transparent pixels — often
  // black — which removeAlpha would reveal as-is. Flattening onto white
  // composites it properly, matching the exported page's own background.
  const pipeline = sharp(imageBytes)
    .flatten({ background: "#ffffff" })
    .extract({ left, top, width: cropWidth, height: cropHeight });

  const outWidth = Math.round((targetCx / EMU_PER_INCH) * PICTURE_EXPORT_DPI);
  const outHeight = Math.round((targetCy / EMU_PER_INCH) * PICTURE_EXPORT_DPI);

  const resized = await pipeline
    .resize(outWidth, outHeight, { kernel: "lanczos3" })
    .toBuffer();

  // The template's picture placeholder is a plain rectangle (prstGeom
  // "rect", not an ellipse) — its circular look came entirely from the
  // placeholder photo itself being pre-masked that way. A freshly
  // cropped/resized upload has no such mask, so it would render as a plain
  // square photo in a round-looking layout. Baking an ellipse mask in here
  // (not in the frontend's CSS-only `rounded-full` preview) reproduces that
  // same look for any photo, and flattening again afterward turns the
  // mask's new transparency into a white surround instead of leaving it
  // transparent (which Word would otherwise show as whatever is behind it).
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${outWidth}" height="${outHeight}">` +
      `<ellipse cx="${outWidth / 2}" cy="${outHeight / 2}" rx="${outWidth / 2}" ry="${outHeight / 2}" fill="#fff"/>` +
      `</svg>`,
  );

  // Two separate sharp() instances, not one chained pipeline: sharp doesn't
  // re-run flatten against composite's own output within a single chain, so
  // flatten here would silently no-op, leaving the masked-out area
  // transparent instead of white.
  const masked = await sharp(resized)
    .composite([{ input: mask, blend: "dest-in" }])
    .toBuffer();

  return sharp(masked).flatten({ background: "#ffffff" }).png().toBuffer();
};
