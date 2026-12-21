import sharp from "sharp";
import { describe, expect, it } from "vitest";

import { cropAndResizePicture } from "../../../src/profile/docx-export/images";

const QUADRANT_SIZE = 200;
const IMAGE_SIZE = QUADRANT_SIZE * 2;

// A 400x400 image split into four solid-color quadrants, so a crop region
// that lands entirely within one quadrant produces an unambiguous,
// near-solid output color — a precise way to verify exactly which part of
// the source image a given zoom/pan adjustment actually selects.
const RED = { r: 255, g: 0, b: 0 };
const GREEN = { r: 0, g: 255, b: 0 };
const BLUE = { r: 0, g: 0, b: 255 };
const YELLOW = { r: 255, g: 255, b: 0 };

const quadrantTestImage = async (): Promise<Buffer> => {
  const solid = (color: { r: number; g: number; b: number }) =>
    sharp({
      create: {
        width: QUADRANT_SIZE,
        height: QUADRANT_SIZE,
        channels: 3,
        background: color,
      },
    })
      .png()
      .toBuffer();

  const [topLeft, topRight, bottomLeft, bottomRight] = await Promise.all([
    solid(RED),
    solid(GREEN),
    solid(BLUE),
    solid(YELLOW),
  ]);

  return sharp({
    create: {
      width: IMAGE_SIZE,
      height: IMAGE_SIZE,
      channels: 3,
      background: "#000000",
    },
  })
    .composite([
      { input: topLeft, left: 0, top: 0 },
      { input: topRight, left: QUADRANT_SIZE, top: 0 },
      { input: bottomLeft, left: 0, top: QUADRANT_SIZE },
      { input: bottomRight, left: QUADRANT_SIZE, top: QUADRANT_SIZE },
    ])
    .png()
    .toBuffer();
};

// EMU values are irrelevant here beyond their ratio — this picks a square
// target frame (ratio 1) to match the square test image.
const SQUARE_TARGET_EMU = 914400;

const centerPixel = async (
  buffer: Buffer,
): Promise<{ r: number; g: number; b: number }> => {
  const { data, info } = await sharp(buffer)
    .raw()
    .toBuffer({ resolveWithObject: true });
  const x = Math.floor(info.width / 2);
  const y = Math.floor(info.height / 2);
  const i = (y * info.width + x) * info.channels;
  return { r: data[i]!, g: data[i + 1]!, b: data[i + 2]! };
};

const isCloseTo = (
  actual: { r: number; g: number; b: number },
  expected: { r: number; g: number; b: number },
) => {
  const tolerance = 10;
  return (
    Math.abs(actual.r - expected.r) <= tolerance &&
    Math.abs(actual.g - expected.g) <= tolerance &&
    Math.abs(actual.b - expected.b) <= tolerance
  );
};

describe("cropAndResizePicture", () => {
  it("at the default adjustment, keeps all four quadrants visible (no pan/zoom)", async () => {
    const image = await quadrantTestImage();
    const output = await cropAndResizePicture(
      image,
      SQUARE_TARGET_EMU,
      SQUARE_TARGET_EMU,
      { zoom: 1, offsetX: 0, offsetY: 0 },
    );

    const { data, info } = await sharp(output)
      .raw()
      .toBuffer({ resolveWithObject: true });
    const pixelAt = (x: number, y: number) => {
      const i = (y * info.width + x) * info.channels;
      return { r: data[i]!, g: data[i + 1]!, b: data[i + 2]! };
    };

    // Sampled near the center but still inside each quadrant, and inside
    // the circular mask baked into the output (see "masks the output to a
    // circle" below) — a corner sample would now land outside that circle.
    const inset = Math.round(info.width * 0.1);
    const mid = Math.round(info.width / 2);
    expect(isCloseTo(pixelAt(mid - inset, mid - inset), RED)).toBe(true);
    expect(isCloseTo(pixelAt(mid + inset, mid - inset), GREEN)).toBe(true);
    expect(isCloseTo(pixelAt(mid - inset, mid + inset), BLUE)).toBe(true);
    expect(isCloseTo(pixelAt(mid + inset, mid + inset), YELLOW)).toBe(true);
  });

  it("masks the output to a circle, with white outside it", async () => {
    const image = await quadrantTestImage();
    const output = await cropAndResizePicture(
      image,
      SQUARE_TARGET_EMU,
      SQUARE_TARGET_EMU,
      { zoom: 1, offsetX: 0, offsetY: 0 },
    );

    const { data, info } = await sharp(output)
      .raw()
      .toBuffer({ resolveWithObject: true });
    const pixelAt = (x: number, y: number) => {
      const i = (y * info.width + x) * info.channels;
      return { r: data[i]!, g: data[i + 1]!, b: data[i + 2]! };
    };
    const WHITE = { r: 255, g: 255, b: 255 };

    // The template's picture placeholder is a plain rectangle, so without
    // this mask baked into the image itself, a fresh upload would render
    // as a square photo instead of reproducing the original (pre-masked)
    // placeholder's circular look.
    expect(isCloseTo(pixelAt(0, 0), WHITE)).toBe(true);
    expect(isCloseTo(pixelAt(info.width - 1, 0), WHITE)).toBe(true);
    expect(isCloseTo(pixelAt(0, info.height - 1), WHITE)).toBe(true);
    expect(isCloseTo(pixelAt(info.width - 1, info.height - 1), WHITE)).toBe(
      true,
    );
  });

  it.each([
    { offsetX: -1, offsetY: -1, label: "top-left", expected: RED },
    { offsetX: 1, offsetY: -1, label: "top-right", expected: GREEN },
    { offsetX: -1, offsetY: 1, label: "bottom-left", expected: BLUE },
    { offsetX: 1, offsetY: 1, label: "bottom-right", expected: YELLOW },
  ])(
    "zoomed in and panned fully to the $label corner selects only that quadrant",
    async ({ offsetX, offsetY, expected }) => {
      const image = await quadrantTestImage();
      const output = await cropAndResizePicture(
        image,
        SQUARE_TARGET_EMU,
        SQUARE_TARGET_EMU,
        { zoom: 2, offsetX, offsetY },
      );

      const color = await centerPixel(output);
      expect(isCloseTo(color, expected)).toBe(true);
    },
  );
});
