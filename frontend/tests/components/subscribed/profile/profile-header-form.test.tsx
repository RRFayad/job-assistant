import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { ProfileHeader } from "@/types/profile";

import type { ProfileAction } from "../../../../src/components/subscribed/profile/profile-reducer";
import { ProfileHeaderForm } from "../../../../src/components/subscribed/profile/profile-header-form";

vi.mock("@/lib/backend/profile", () => ({
  fetchProfileSuggestion: vi.fn(),
}));

const header: ProfileHeader = {
  fullName: "Jane Doe",
  careerTitle: "AI Engineer",
  email: "jane@example.com",
  phone: "",
  location: "",
  links: [],
  primaryColor: "#000000",
  secondaryColor: "#000000",
  picture: "data:image/png;base64,AAAA",
  pictureAdjustment: { zoom: 1, offsetX: 0, offsetY: 0 },
};

const lastHeaderDispatched = (
  dispatch: ReturnType<typeof vi.fn>,
): ProfileHeader => {
  const calls = dispatch.mock.calls as [ProfileAction][];
  const updates = calls
    .map(([action]) => action)
    .filter((action) => action.type === "UPDATE_HEADER");
  return updates[updates.length - 1]!.header;
};

describe("ProfileHeaderForm picture adjustment", () => {
  it("reverts to the pre-open adjustment on an outside click", () => {
    const dispatch = vi.fn();
    const { rerender } = render(
      <ProfileHeaderForm header={header} dispatch={dispatch} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Adjust photo" }));
    fireEvent.change(screen.getByLabelText("Zoom"), {
      target: { value: "2" },
    });

    const dragged = lastHeaderDispatched(dispatch);
    expect(dragged.pictureAdjustment.zoom).toBe(2);

    // The parent re-renders with the dragged value, as the real reducer does.
    rerender(<ProfileHeaderForm header={dragged} dispatch={dispatch} />);

    fireEvent.pointerDown(document.body);

    const reverted = lastHeaderDispatched(dispatch);
    expect(reverted.pictureAdjustment).toEqual(header.pictureAdjustment);
    expect(screen.getByRole("button", { name: "Adjust photo" })).toBeDefined();
  });

  it("keeps the adjustment when Done adjusting is clicked", () => {
    const dispatch = vi.fn();
    const { rerender } = render(
      <ProfileHeaderForm header={header} dispatch={dispatch} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Adjust photo" }));
    fireEvent.change(screen.getByLabelText("Zoom"), {
      target: { value: "2" },
    });

    const dragged = lastHeaderDispatched(dispatch);
    rerender(<ProfileHeaderForm header={dragged} dispatch={dispatch} />);

    const callsBeforeDone = dispatch.mock.calls.length;
    fireEvent.click(screen.getByRole("button", { name: "Done adjusting" }));

    // Clicking "Done adjusting" only closes the panel — it's inside the
    // controls wrapper, so the outside-click revert doesn't fire.
    expect(dispatch.mock.calls.length).toBe(callsBeforeDone);
    expect(screen.getByRole("button", { name: "Adjust photo" })).toBeDefined();
  });
});
