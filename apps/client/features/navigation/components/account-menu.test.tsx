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
  it("closes when clicking outside", () => {
    render(
      <div>
        <div data-testid="outside">Ngoài menu</div>
        <AccountMenu user={user} />
      </div>,
    );

    const summary = screen.getByLabelText("Mở menu tài khoản của vy");
    const details = summary.closest("details") as HTMLDetailsElement;

    details.open = true;
    expect(details.open).toBe(true);

    fireEvent.pointerDown(screen.getByTestId("outside"), {
      button: 0,
      ctrlKey: false,
    });
    expect(details.open).toBe(false);
  });

  it("closes when navigating to a new pathname", () => {
    const { rerender } = render(<AccountMenu user={user} />);

    const summary = screen.getByLabelText("Mở menu tài khoản của vy");
    const details = summary.closest("details") as HTMLDetailsElement;

    details.open = true;
    expect(details.open).toBe(true);

    mockPathname = "/me";
    rerender(<AccountMenu user={user} />);

    expect(details.open).toBe(false);
  });
});
