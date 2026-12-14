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

const {
  changeProjectWorkItemStatus,
  createProjectWorkItem,
  getProjectWorkItemHistory,
  reorderProjectWorkItemBacklog,
  updateProjectWorkItem,
} = vi.hoisted(() => ({
  changeProjectWorkItemStatus: vi.fn(),
  createProjectWorkItem: vi.fn(),
  getProjectWorkItemHistory: vi.fn(),
  reorderProjectWorkItemBacklog: vi.fn(),
  updateProjectWorkItem: vi.fn(),
}));

vi.mock("@/features/project-work/actions/project-work-item", () => ({
  changeProjectWorkItemStatus,
  createProjectWorkItem,
  getProjectWorkItemHistory,
  reorderProjectWorkItemBacklog,
  updateProjectWorkItem,
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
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

  it("edits a Work Item in a right-side sheet", async () => {
    const updated = {
      ...created,
      backlogRevision: 3,
      workItem: { ...created.workItem, title: "Design API v2", revision: 2 },
    };
    updateProjectWorkItem.mockResolvedValue({
      status: "success",
      result: updated,
    });

    render(
      <ProjectWorkItems
        initialBoard={{ ...emptyBoard, items: [created.workItem] }}
        canMutate
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Sửa" }));

    expect(
      await screen.findByRole("dialog", { name: "Chỉnh sửa công việc" }),
    ).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Tên công việc"), {
      target: { value: "Design API v2" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Lưu thay đổi" }));

    expect(
      await screen.findByRole("heading", { name: "Design API v2" }),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(updateProjectWorkItem).toHaveBeenCalledWith({
        projectId: emptyBoard.projectId,
        workItemId: created.workItem.id,
        expectedRevision: created.workItem.revision,
        title: "Design API v2",
        description: null,
      }),
    );
    expect(
      screen.queryByRole("dialog", { name: "Chỉnh sửa công việc" }),
    ).not.toBeInTheDocument();
  });

  it("saves a blocked reason using the revision returned from content update", async () => {
    const blockedItem = {
      ...created.workItem,
      status: "BLOCKED" as const,
      position: null,
      blockedReason: "Waiting for review",
    };
    updateProjectWorkItem.mockResolvedValue({
      status: "success",
      result: {
        backlogRevision: 3,
        workItem: { ...blockedItem, title: "Design API v2", revision: 2 },
      },
    });
    changeProjectWorkItemStatus.mockResolvedValue({
      status: "success",
      result: {
        backlogRevision: 4,
        workItem: {
          ...blockedItem,
          title: "Design API v2",
          blockedReason: "Waiting for security review",
          revision: 3,
        },
      },
    });

    render(
      <ProjectWorkItems
        initialBoard={{ ...emptyBoard, items: [blockedItem] }}
        canMutate
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Sửa" }));
    fireEvent.change(screen.getByLabelText("Tên công việc"), {
      target: { value: "Design API v2" },
    });
    fireEvent.change(screen.getByLabelText("Lý do đang chờ"), {
      target: { value: "Waiting for security review" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Lưu thay đổi" }));

    await waitFor(() =>
      expect(changeProjectWorkItemStatus).toHaveBeenCalledWith({
        projectId: emptyBoard.projectId,
        workItemId: blockedItem.id,
        expectedRevision: 2,
        status: "BLOCKED",
        blockedReason: "Waiting for security review",
      }),
    );
    expect(
      await screen.findByText("Waiting for security review"),
    ).toBeInTheDocument();
  });

  it("does not claim content was saved when only the blocked reason failed", async () => {
    const blockedItem = {
      ...created.workItem,
      status: "BLOCKED" as const,
      position: null,
      blockedReason: "Waiting for review",
    };
    changeProjectWorkItemStatus.mockResolvedValue({
      status: "error",
      message: "Could not update the blocked reason.",
    });

    render(
      <ProjectWorkItems
        initialBoard={{ ...emptyBoard, items: [blockedItem] }}
        canMutate
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Sửa" }));
    fireEvent.change(screen.getByLabelText("Lý do đang chờ"), {
      target: { value: "Waiting for security review" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Lưu thay đổi" }));

    const error = await screen.findByText(
      "Could not update the blocked reason.",
    );
    expect(error).toBeInTheDocument();
    expect(error).not.toHaveTextContent("đã lưu");
    expect(updateProjectWorkItem).not.toHaveBeenCalled();
  });

  it("disables saving when the trimmed title is empty", async () => {
    render(
      <ProjectWorkItems
        initialBoard={{ ...emptyBoard, items: [created.workItem] }}
        canMutate
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Sửa" }));
    await screen.findByRole("dialog", { name: "Chỉnh sửa công việc" });
    fireEvent.change(screen.getByLabelText("Tên công việc"), {
      target: { value: "   " },
    });

    expect(screen.getByRole("button", { name: "Lưu thay đổi" })).toBeDisabled();
    expect(updateProjectWorkItem).not.toHaveBeenCalled();
  });

  it("renders status columns and moves a card by dragging it to a valid column", async () => {
    const inProgressItem = {
      ...created.workItem,
      id: "d187a11d-54f0-4cd7-9754-b9789e229893",
      title: "Implement endpoint",
      status: "IN_PROGRESS" as const,
      position: null,
    };
    const board: ProjectWorkItemBoardResponse = {
      ...emptyBoard,
      items: [
        created.workItem,
        {
          ...created.workItem,
          id: "remaining",
          title: "Review API",
          position: 2,
        },
        inProgressItem,
      ],
    };
    const dataTransfer = {
      effectAllowed: "",
      dropEffect: "",
      setData: vi.fn(),
      getData: vi.fn(() => created.workItem.id),
    } as unknown as DataTransfer;

    changeProjectWorkItemStatus.mockResolvedValue({
      status: "success",
      result: {
        backlogRevision: 3,
        workItem: {
          ...created.workItem,
          status: "IN_PROGRESS",
          position: null,
          revision: 2,
        },
      },
    });

    render(<ProjectWorkItems initialBoard={board} canMutate />);

    expect(
      screen.getByRole("heading", { name: "Cần làm" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Đang làm" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Đang làm" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", {
        name: "Thao tác trạng thái: Design API",
      }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText("Lịch sử trạng thái")).not.toBeInTheDocument();
    expect(getProjectWorkItemHistory).not.toHaveBeenCalled();

    const todoCard = screen
      .getByRole("heading", { name: "Design API" })
      .closest("li");
    const inProgressColumn = screen.getByRole("list", { name: "Đang làm" });
    expect(todoCard).not.toBeNull();
    expect(todoCard).toHaveAttribute("draggable", "true");
    expect(todoCard!.closest("section")).toHaveClass(
      "h-[min(70vh,36rem)]",
      "min-h-[24rem]",
    );
    expect(inProgressColumn).toHaveClass("flex-1", "overflow-y-auto");
    expect(inProgressColumn.closest("section")).toHaveClass(
      "h-[min(70vh,36rem)]",
      "min-h-[24rem]",
    );

    expect(
      screen.queryByRole("button", { name: /Kéo công việc/ }),
    ).not.toBeInTheDocument();
    fireEvent.dragStart(todoCard!, { dataTransfer });
    fireEvent.dragOver(inProgressColumn, { dataTransfer });
    fireEvent.drop(inProgressColumn, { dataTransfer });

    await waitFor(() =>
      expect(changeProjectWorkItemStatus).toHaveBeenCalledWith({
        projectId: board.projectId,
        workItemId: created.workItem.id,
        expectedRevision: created.workItem.revision,
        status: "IN_PROGRESS",
        blockedReason: undefined,
      }),
    );
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Đưa Review API lên" }),
      ).toBeDisabled(),
    );
    expect(
      screen.getByRole("button", { name: "Đưa Review API xuống" }),
    ).toBeDisabled();
  });

  it("blocks dragging only when the text selection intersects that card", () => {
    const otherTodoItem = {
      ...created.workItem,
      id: "d187a11d-54f0-4cd7-9754-b9789e229893",
      title: "Write tests",
      position: 2,
    };
    const dataTransfer = {
      effectAllowed: "",
      setData: vi.fn(),
    } as unknown as DataTransfer;

    render(
      <ProjectWorkItems
        initialBoard={{
          ...emptyBoard,
          items: [{ ...created.workItem, position: 1 }, otherTodoItem],
        }}
        canMutate
      />,
    );
    const card = screen
      .getByRole("heading", { name: "Design API" })
      .closest("li");
    expect(card).not.toBeNull();

    const selection = window.getSelection();
    expect(selection).not.toBeNull();
    const range = document.createRange();
    range.selectNodeContents(
      screen.getByRole("heading", { name: "Write tests" }),
    );
    selection!.addRange(range);
    const containsNode = vi.fn().mockReturnValue(false);
    Object.defineProperty(selection, "containsNode", {
      configurable: true,
      value: containsNode,
    });
    vi.spyOn(window, "getSelection").mockReturnValue(selection);

    fireEvent.dragStart(card!, { dataTransfer });
    expect(dataTransfer.setData).toHaveBeenCalledWith(
      "text/plain",
      created.workItem.id,
    );

    selection!.removeAllRanges();
    const cardRange = document.createRange();
    cardRange.selectNodeContents(
      screen.getByRole("heading", { name: "Design API" }),
    );
    selection!.addRange(cardRange);
    containsNode.mockReturnValue(true);
    fireEvent.dragStart(card!, { dataTransfer });
    expect(containsNode).toHaveBeenLastCalledWith(card, true);
    expect(dataTransfer.setData).toHaveBeenCalledTimes(1);
    selection!.removeAllRanges();
  });

  it("reorders TODO cards by dropping one above another", async () => {
    const secondTodoItem = {
      ...created.workItem,
      id: "d187a11d-54f0-4cd7-9754-b9789e229893",
      title: "Write tests",
      position: 2,
    };
    const board: ProjectWorkItemBoardResponse = {
      ...emptyBoard,
      backlogRevision: 7,
      items: [{ ...created.workItem, position: 1 }, secondTodoItem],
    };
    const dataTransfer = {
      effectAllowed: "",
      dropEffect: "",
      setData: vi.fn(),
      getData: vi.fn(() => secondTodoItem.id),
    } as unknown as DataTransfer;

    reorderProjectWorkItemBacklog.mockResolvedValue({
      status: "success",
      result: {
        ...board,
        backlogRevision: 8,
        items: [secondTodoItem, { ...created.workItem, position: 2 }],
      },
    });

    render(<ProjectWorkItems initialBoard={board} canMutate />);

    const firstCard = screen
      .getByRole("heading", { name: "Design API" })
      .closest("li");
    const secondCard = screen
      .getByRole("heading", { name: "Write tests" })
      .closest("li");
    expect(firstCard).not.toBeNull();
    expect(secondCard).not.toBeNull();

    fireEvent.dragStart(secondCard!, { dataTransfer });
    expect(secondCard).toHaveClass("opacity-50");
    fireEvent.dragOver(firstCard!, { dataTransfer, clientY: 0 });
    expect(firstCard).toHaveClass("ring-2");
    fireEvent.drop(firstCard!, { dataTransfer, clientY: 0 });

    await waitFor(() =>
      expect(reorderProjectWorkItemBacklog).toHaveBeenCalledWith({
        projectId: board.projectId,
        expectedBacklogRevision: 7,
        workItemIds: [secondTodoItem.id, created.workItem.id],
      }),
    );
  });
});
