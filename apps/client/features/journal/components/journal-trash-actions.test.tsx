// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";

import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { changeJournalEntryState, emptyJournalTrash, refresh, notifySuccess } =
  vi.hoisted(() => ({
    changeJournalEntryState: vi.fn(),
    emptyJournalTrash: vi.fn(),
    refresh: vi.fn(),
    notifySuccess: vi.fn(),
  }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh }),
}));

vi.mock("@/features/journal/actions/journal", () => ({
  changeJournalEntryState,
  emptyJournalTrash,
}));

vi.mock("@/lib/toast", () => ({ notifySuccess }));

import {
  JournalEmptyTrashButton,
  JournalTrashRestoreButton,
} from "./journal-trash-actions";

beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

describe("JournalTrashRestoreButton", () => {
  it("restores a single trashed entry and refreshes the list", async () => {
    changeJournalEntryState.mockResolvedValue({
      status: "success",
      entry: { id: "entry-1", title: "Trang cũ", revision: 4 },
    });

    render(
      <JournalTrashRestoreButton
        entryId="entry-1"
        title="Trang cũ"
        revision={3}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Khôi phục" }));

    await waitFor(() =>
      expect(changeJournalEntryState).toHaveBeenCalledWith({
        id: "entry-1",
        action: "restore",
        expectedRevision: 3,
      }),
    );
    expect(notifySuccess).toHaveBeenCalledWith('Đã khôi phục "Trang cũ"');
    expect(refresh).toHaveBeenCalledOnce();
  });
});

describe("JournalEmptyTrashButton", () => {
  it("requires confirmation before emptying trash", async () => {
    emptyJournalTrash.mockResolvedValue({
      status: "success",
      deletedCount: 2,
    });

    render(<JournalEmptyTrashButton />);

    fireEvent.click(screen.getByRole("button", { name: "Dọn sạch thùng rác" }));
    expect(emptyJournalTrash).not.toHaveBeenCalled();

    fireEvent.click(
      await screen.findByRole("button", { name: "Xóa vĩnh viễn tất cả" }),
    );

    await waitFor(() => expect(emptyJournalTrash).toHaveBeenCalledOnce());
    expect(notifySuccess).toHaveBeenCalledWith(
      "Đã xóa vĩnh viễn 2 trang trong thùng rác",
    );
    expect(refresh).toHaveBeenCalledOnce();
  });
});
