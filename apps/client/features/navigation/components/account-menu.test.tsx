// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

let mockPathname = "/journal";

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
}));

const logoutMock = vi.fn().mockResolvedValue(undefined);
vi.mock("@/features/auth/actions/auth", () => ({
  logout: () => logoutMock(),
}));

import { AccountMenu } from "./account-menu";

afterEach(() => {
  cleanup();
  mockPathname = "/journal";
  logoutMock.mockClear();
});

const user = { email: "vy@example.com", username: "vy" };

describe("AccountMenu", () => {
  it("opens on trigger interaction and closes when clicking outside", async () => {
    render(
      <div>
        <div data-testid="outside">Ngoài menu</div>
        <AccountMenu user={user} />
      </div>,
    );

    const trigger = screen.getByRole("button", {
      name: "Mở menu tài khoản của vy",
    });

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    fireEvent.pointerDown(trigger, { button: 0, ctrlKey: false });
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: "Hồ sơ cá nhân" }),
    ).toBeInTheDocument();

    // Radix DismissableLayer registers the outside-pointerdown listener on the next tick.
    await new Promise((resolve) => setTimeout(resolve, 0));

    fireEvent.pointerDown(screen.getByTestId("outside"), {
      button: 0,
      ctrlKey: false,
    });
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("closes when navigating to a new pathname", () => {
    const { rerender } = render(<AccountMenu user={user} />);

    const trigger = screen.getByRole("button", {
      name: "Mở menu tài khoản của vy",
    });
    fireEvent.pointerDown(trigger, { button: 0, ctrlKey: false });
    expect(screen.getByRole("menu")).toBeInTheDocument();

    mockPathname = "/me";
    rerender(<AccountMenu user={user} />);

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });
});
