// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { it, expect, vi } from "vitest";
import { TodayResume } from "./today-resume";
const refresh = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
it("refreshes once on return and unregisters on unmount", () => {
  const { unmount } = render(<TodayResume />);
  const state = vi.spyOn(document, "visibilityState", "get");
  try {
    state.mockReturnValue("hidden");
    document.dispatchEvent(new Event("visibilitychange"));
    expect(refresh).not.toHaveBeenCalled();
    state.mockReturnValue("visible");
    document.dispatchEvent(new Event("visibilitychange"));
    expect(refresh).toHaveBeenCalledOnce();
  } finally {
    unmount();
    state.mockRestore();
  }
  document.dispatchEvent(new Event("visibilitychange"));
  expect(refresh).toHaveBeenCalledOnce();
});
