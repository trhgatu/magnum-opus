// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ContextNavigation } from "@/features/navigation/components/context-navigation";

const navigation = vi.hoisted(() => ({ pathname: "/journal/entry-id" }));

vi.mock("next/navigation", () => ({
  usePathname: () => navigation.pathname,
}));

describe("ContextNavigation", () => {
  beforeEach(() => {
    navigation.pathname = "/journal/entry-id";
  });

  afterEach(() => cleanup());

  it("opens the active product space and marks its capability", () => {
    render(<ContextNavigation />);
    const activeSpace = screen
      .getByText("Phản chiếu")
      .closest("details") as HTMLDetailsElement;

    expect(activeSpace.open).toBe(true);
    expect(
      screen
        .getByRole("link", { name: "Nhật ký" })
        .getAttribute("aria-current"),
    ).toBe("page");
  });

  it("exposes every available space, including Crucible", () => {
    render(<ContextNavigation />);

    expect(screen.queryByText("Crucible")).not.toBeNull();
    expect(
      screen.getByRole("link", { name: "Project" }).getAttribute("href"),
    ).toBe("/projects");
  });

  it("notifies the mobile shell after choosing a capability", () => {
    const onNavigate = vi.fn();
    render(<ContextNavigation onNavigate={onNavigate} />);

    fireEvent.click(screen.getByRole("link", { name: "Ký ức" }));

    expect(onNavigate).toHaveBeenCalledOnce();
  });

  it("provides accessible names and native hints for icon-only mode", () => {
    render(<ContextNavigation />);

    expect(screen.getByRole("link", { name: "Nhật ký" }).title).toBe("Nhật ký");
    expect(screen.getByRole("link", { name: "Ký ức" }).title).toBe("Ký ức");
  });

  it("keeps all capability links open in collapsed mode even if a space was closed", () => {
    navigation.pathname = "/me";
    const { rerender } = render(<ContextNavigation collapsed={false} />);

    const summary = screen.getByText("Phản chiếu").closest("summary")!;
    const details = summary.closest("details") as HTMLDetailsElement;

    fireEvent.click(summary);
    expect(details.open).toBe(false);

    rerender(<ContextNavigation collapsed />);
    expect(details.open).toBe(true);
    expect(screen.getByRole("link", { name: "Nhật ký" })).toBeTruthy();

    rerender(<ContextNavigation collapsed={false} />);
    expect(details.open).toBe(false);
  });
});
