// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";

import type {
  ProjectWorkItemBoardResponse,
  ProjectWorkItemMutationResponse,
} from "@repo/contracts";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ProjectWorkItems } from "./project-work-items";

const { createProjectWorkItem } = vi.hoisted(() => ({
  createProjectWorkItem: vi.fn(),
}));

vi.mock("@/features/project-work/actions/project-work-item", () => ({
  changeProjectWorkItemStatus: vi.fn(),
  createProjectWorkItem,
  getProjectWorkItemHistory: vi.fn(),
  reorderProjectWorkItemBacklog: vi.fn(),
  updateProjectWorkItem: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const emptyBoard: ProjectWorkItemBoardResponse = {
  projectId: "8d07d59b-fcfb-47d7-87d7-a663d159f916",
  backlogRevision: 1,
  items: [],
};

const created: ProjectWorkItemMutationResponse = {
  backlogRevision: 2,
  workItem: {
    id: "53068292-5c66-4f4a-9bdb-79d9cc3a4b99",
    projectId: emptyBoard.projectId,
    title: "Design API",
    description: null,
    status: "TODO",
    blockedReason: null,
    position: 1,
    revision: 1,
    createdAt: "2026-12-13T00:00:00.000Z",
    updatedAt: "2026-12-13T00:00:00.000Z",
  },
};

describe("ProjectWorkItems", () => {
  it("explains an empty backlog and hides mutations for a closed Project", () => {
    render(<ProjectWorkItems initialBoard={emptyBoard} canMutate={false} />);

    expect(
      screen.getByText("Chưa có công việc nào trong Project này."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Project đã đóng; công việc chỉ có thể xem."),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Thêm" }),
    ).not.toBeInTheDocument();
  });

  it("adds a created Work Item using the mutation response", async () => {
    createProjectWorkItem.mockResolvedValue({
      status: "success",
      result: created,
    });

    render(<ProjectWorkItems initialBoard={emptyBoard} canMutate />);
    fireEvent.change(
      screen.getByRole("textbox", { name: "Tên công việc mới" }),
      {
        target: { value: "Design API" },
      },
    );
    fireEvent.click(screen.getByRole("button", { name: "Thêm" }));

    expect(
      await screen.findByRole("heading", { name: "Design API" }),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByText("1 công việc")).toBeInTheDocument(),
    );
    expect(createProjectWorkItem).toHaveBeenCalledWith({
      projectId: emptyBoard.projectId,
      title: "Design API",
      description: "",
    });
  });
});
