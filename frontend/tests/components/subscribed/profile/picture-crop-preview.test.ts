import { describe, expect, it } from "vitest";

import { picturePreviewStyle } from "../../../../src/components/subscribed/profile/picture-crop-preview";

describe("picturePreviewStyle", () => {
  it("is a plain centered cover for an already-square image at zoom 1", () => {
    const style = picturePreviewStyle(
      { width: 500, height: 500 },
      { zoom: 1, offsetX: 0, offsetY: 0 },
    );

    expect(style.backgroundSize).toBe("100% 100%");
    expect(style.backgroundPosition).toBe("50% 50%");
  });

  it("only has panning room on the overflowing axis at zoom 1", () => {
    // Landscape source (wider than tall): the square crop is pinned to the
    // full height at zoom 1 (no vertical slack), with horizontal overflow.
    const style = picturePreviewStyle(
      { width: 800, height: 600 },
      { zoom: 1, offsetX: 0, offsetY: 0 },
    );

    const [sizeX, sizeY] = style.backgroundSize.split(" ").map(parseFloat);
    expect(sizeY).toBeCloseTo(100); // pinned: no vertical room
    expect(sizeX).toBeGreaterThan(100); // overflow: horizontal room exists
  });

  it("gains panning room on the previously-pinned axis as zoom increases", () => {
    // This is the bug a CSS object-fit:cover + transform:scale approximation
    // gets wrong: zooming in should open up NEW room on both axes (the
    // backend's crop window shrinks on both), not just magnify a crop that
    // was already locked to one axis.
    const style = picturePreviewStyle(
      { width: 800, height: 600 },
      { zoom: 2, offsetX: 0, offsetY: 0 },
    );

    const [, sizeY] = style.backgroundSize.split(" ").map(parseFloat);
    expect(sizeY).toBeGreaterThan(100);
  });

  it("maps offset -1/0/1 to background-position 0%/50%/100%", () => {
    const natural = { width: 800, height: 600 };

    expect(
      picturePreviewStyle(natural, { zoom: 2, offsetX: -1, offsetY: 1 })
        .backgroundPosition,
    ).toBe("0% 100%");
    expect(
      picturePreviewStyle(natural, { zoom: 2, offsetX: 0, offsetY: 0 })
        .backgroundPosition,
    ).toBe("50% 50%");
    expect(
      picturePreviewStyle(natural, { zoom: 2, offsetX: 1, offsetY: -1 })
        .backgroundPosition,
    ).toBe("100% 0%");
  });
});
