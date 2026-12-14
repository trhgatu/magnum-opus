// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ProjectDetailTabs } from "./project-detail-tabs";

afterEach(cleanup);

describe("ProjectDetailTabs", () => {
  it("shows the work board by default and switches to lifecycle activity", () => {
    render(
      <ProjectDetailTabs
        workCount={9}
        lifecycleSummary="Cycle 3 · đang chạy"
        workContent={<div>Kanban board</div>}
        lifecycleContent={<div>Cycle history</div>}
      />,
    );

    expect(
      screen.getByRole("tabpanel", { name: /Công việc/, hidden: true }),
    ).toBeVisible();
    const [, lifecyclePanel] = screen.getAllByRole("tabpanel", {
      hidden: true,
    });
    expect(lifecyclePanel).not.toBeVisible();

    fireEvent.click(screen.getByRole("tab", { name: /Vòng đời & hoạt động/ }));

    expect(lifecyclePanel).toBeVisible();
    expect(screen.getByText("Cycle history")).toBeVisible();
  });

  it("supports arrow keys, Home, End, and wrap-around navigation", () => {
    render(
      <ProjectDetailTabs
        workCount={0}
        lifecycleSummary="0 vòng đã khép"
        workContent={<div>Kanban board</div>}
        lifecycleContent={<div>Cycle history</div>}
      />,
    );
    const workTab = screen.getByRole("tab", { name: /Công việc/ });

    workTab.focus();
    fireEvent.keyDown(workTab, { key: "ArrowRight" });

    const lifecycleTab = screen.getByRole("tab", {
      name: /Vòng đời & hoạt động/,
    });
    const [workPanel, lifecyclePanel] = screen.getAllByRole("tabpanel", {
      hidden: true,
    });

    expect(lifecycleTab).toHaveFocus();
    expect(lifecycleTab).toHaveAttribute("aria-selected", "true");
    expect(lifecyclePanel).toBeVisible();
    expect(workPanel).not.toBeVisible();

    fireEvent.keyDown(lifecycleTab, { key: "ArrowRight" });
    expect(workTab).toHaveFocus();
    expect(workTab).toHaveAttribute("aria-selected", "true");
    expect(workPanel).toBeVisible();
    expect(lifecyclePanel).not.toBeVisible();

    fireEvent.keyDown(workTab, { key: "ArrowLeft" });
    expect(lifecycleTab).toHaveFocus();
    expect(lifecyclePanel).toBeVisible();
    expect(workPanel).not.toBeVisible();

    fireEvent.keyDown(lifecycleTab, { key: "Home" });
    expect(workTab).toHaveFocus();
    expect(workPanel).toBeVisible();
    expect(lifecyclePanel).not.toBeVisible();

    fireEvent.keyDown(workTab, { key: "End" });
    expect(lifecycleTab).toHaveFocus();
    expect(lifecyclePanel).toBeVisible();
    expect(workPanel).not.toBeVisible();
  });
});
