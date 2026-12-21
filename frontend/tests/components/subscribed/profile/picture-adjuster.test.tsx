import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { PictureAdjuster } from "../../../../src/components/subscribed/profile/picture-adjuster";

const PICTURE = "data:image/png;base64,AAAA";

describe("PictureAdjuster", () => {
  it("reports a new zoom when the slider changes", () => {
    const onChange = vi.fn();
    render(
      <PictureAdjuster
        picture={PICTURE}
        adjustment={{ zoom: 1, offsetX: 0, offsetY: 0 }}
        onChange={onChange}
      />,
    );

    fireEvent.change(screen.getByLabelText("Zoom"), {
      target: { value: "2" },
    });

    expect(onChange).toHaveBeenCalledWith({
      zoom: 2,
      offsetX: 0,
      offsetY: 0,
    });
  });

  it("pans by dragging, and stops once the pointer is released", () => {
    const onChange = vi.fn();
    const { container, rerender } = render(
      <PictureAdjuster
        picture={PICTURE}
        adjustment={{ zoom: 1, offsetX: 0, offsetY: 0 }}
        onChange={onChange}
      />,
    );
    const frame = container.querySelector("div[class*='cursor-grab']")!;

    fireEvent.pointerDown(frame, { pointerId: 1 });
    fireEvent.pointerMove(frame, {
      pointerId: 1,
      movementX: 40,
      movementY: -20,
    });

    expect(onChange).toHaveBeenCalledTimes(1);
    const [first] = onChange.mock.calls[0]!;
    // Dragging right/up moves the photo with the cursor, revealing more of
    // its left/bottom — the opposite of the raw offset direction.
    expect(first.offsetX).toBeLessThan(0);
    expect(first.offsetY).toBeGreaterThan(0);

    // The parent re-renders with the new adjustment, as the real form does.
    rerender(
      <PictureAdjuster
        picture={PICTURE}
        adjustment={first}
        onChange={onChange}
      />,
    );
    fireEvent.pointerUp(frame, { pointerId: 1 });
    fireEvent.pointerMove(frame, { pointerId: 1, movementX: 40, movementY: 0 });

    // No further onChange after pointerUp — the drag has ended.
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("clamps pan to the [-1, 1] range", () => {
    const onChange = vi.fn();
    const { container } = render(
      <PictureAdjuster
        picture={PICTURE}
        adjustment={{ zoom: 1, offsetX: 0.95, offsetY: 0 }}
        onChange={onChange}
      />,
    );
    const frame = container.querySelector("div[class*='cursor-grab']")!;

    fireEvent.pointerDown(frame, { pointerId: 1 });
    fireEvent.pointerMove(frame, {
      pointerId: 1,
      movementX: -10_000,
      movementY: 0,
    });

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ offsetX: 1 }),
    );
  });
});
