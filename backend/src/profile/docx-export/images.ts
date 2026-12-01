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

  return pipeline
    .resize(outWidth, outHeight, { kernel: "lanczos3" })
    .png()
    .toBuffer();
};
