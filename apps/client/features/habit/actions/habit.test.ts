import { beforeEach, describe, expect, it, vi } from "vitest";

const { apiFetch, redirect, revalidatePath } = vi.hoisted(() => ({
  apiFetch: vi.fn(),
  redirect: vi.fn(),
  revalidatePath: vi.fn(),
}));

const currentUser = vi.hoisted(() => vi.fn());
vi.mock("@/features/account/api/current-user", () => ({
  getCurrentUser: currentUser,
}));
vi.mock("next/cache", () => ({
  revalidatePath,
}));

vi.mock("next/navigation", () => ({ redirect }));

vi.mock("@/lib/api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api")>();

  return {
    ...actual,
    apiFetch,
  };
});

import { ApiError } from "@/lib/api";
import {
  changeHabitCheckIn,
  changeHabitState,
  createHabit,
  deleteHabitPermanently,
  logHabitRelapse,
  reloadHabit,
  trashHabit,
  updateHabit,
} from "./habit";

const habit = {
  id: "72b45d9d-7ac6-4ec8-b3bc-5d67134b9676",
  title: "Thiền 10 phút",
  description: "Một hành động nhỏ để lặp lại có chủ ý.",
  type: "BUILD" as const,
  frequencyType: "DAILY" as const,
  frequencyDays: [] as number[],
  quitStartedAt: null,
  state: "ACTIVE",
  revision: 1,
  createdAt: "2026-08-28T06:00:00.000Z",
  updatedAt: "2026-08-28T06:00:00.000Z",
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("Habit Server Actions", () => {
  it("creates a Habit with a normalized DAILY form", async () => {
    apiFetch.mockResolvedValue(habit);

    await expect(
      createHabit({
        type: "BUILD",
        title: "  Thiền 10 phút  ",
        description: "  Một hành động nhỏ để lặp lại có chủ ý.  ",
        frequencyType: "DAILY",
        // DAILY luôn bỏ frequencyDays bất kể input truyền gì.
        frequencyDays: [3, 5],
      }),
    ).resolves.toEqual({ status: "success", habit });

    expect(apiFetch).toHaveBeenCalledWith("/habits", {
      method: "POST",
      body: JSON.stringify({
        title: "Thiền 10 phút",
        description: "Một hành động nhỏ để lặp lại có chủ ý.",
        frequencyType: "DAILY",
        frequencyDays: [],
        type: "BUILD",
      }),
    });

    expect(revalidatePath).toHaveBeenCalledWith("/habits");
  });

  it("normalizes and sorts WEEKLY frequency days", async () => {
    apiFetch.mockResolvedValue({
      ...habit,
      frequencyType: "WEEKLY",
      frequencyDays: [1, 3, 5],
    });

    await createHabit({
      type: "BUILD",
      title: "Thiền",
      description: null,
      frequencyType: "WEEKLY",
      frequencyDays: [5, 1, 5, 3],
    });

    expect(apiFetch).toHaveBeenCalledWith(
      "/habits",
      expect.objectContaining({
        body: JSON.stringify({
          title: "Thiền",
          description: null,
          frequencyType: "WEEKLY",
          frequencyDays: [1, 3, 5],
          type: "BUILD",
        }),
      }),
    );
  });

  it("rejects an empty title before contacting the API", async () => {
    await expect(
      createHabit({
        type: "BUILD",
        title: "   ",
        description: null,
        frequencyType: "DAILY",
        frequencyDays: [],
      }),
    ).resolves.toEqual({
      status: "error",
      message: "Dữ liệu thói quen không hợp lệ.",
    });

    expect(apiFetch).not.toHaveBeenCalled();
  });

  it("rejects a WEEKLY Habit with no days selected", async () => {
    await expect(
      createHabit({
        type: "BUILD",
        title: "Thiền",
        description: null,
        frequencyType: "WEEKLY",
        frequencyDays: [],
      }),
    ).resolves.toEqual({
      status: "error",
      message: "Dữ liệu thói quen không hợp lệ.",
    });

    expect(apiFetch).not.toHaveBeenCalled();
  });

  it("updates a Habit at the expected revision", async () => {
    const updated = { ...habit, title: "Thiền 15 phút", revision: 2 };
    apiFetch.mockResolvedValue(updated);

    await expect(
      updateHabit({
        type: "BUILD",
        id: habit.id,
        title: "  Thiền 15 phút  ",
        description: habit.description,
        frequencyType: "DAILY",
        frequencyDays: [],
        expectedRevision: 1,
      }),
    ).resolves.toEqual({ status: "success", habit: updated });

    expect(apiFetch).toHaveBeenCalledWith(`/habits/${habit.id}`, {
      method: "PUT",
      body: JSON.stringify({
        title: "Thiền 15 phút",
        description: habit.description,
        frequencyType: "DAILY",
        frequencyDays: [],
        expectedRevision: 1,
      }),
    });

    expect(revalidatePath).toHaveBeenCalledWith("/habits");
    expect(revalidatePath).toHaveBeenCalledWith(`/habits/${habit.id}`);
  });

  it("rejects an invalid id before contacting the API", async () => {
    await expect(
      updateHabit({
        type: "BUILD",
        id: "not-a-uuid",
        title: "Thiền 15 phút",
        description: null,
        frequencyType: "DAILY",
        frequencyDays: [],
        expectedRevision: 1,
      }),
    ).resolves.toEqual({
      status: "error",
      message: "Dữ liệu thói quen không hợp lệ.",
    });

    expect(apiFetch).not.toHaveBeenCalled();
  });

  it("preserves a revision conflict returned by the backend", async () => {
    apiFetch.mockRejectedValue(
      new ApiError({
        kind: "conflict",
        status: 409,
        code: "HABIT_REVISION_CONFLICT",
        message: "unsafe backend detail",
      }),
    );

    await expect(
      updateHabit({
        type: "BUILD",
        id: habit.id,
        title: "Thiền 15 phút",
        description: null,
        frequencyType: "DAILY",
        frequencyDays: [],
        expectedRevision: 1,
      }),
    ).resolves.toMatchObject({
      status: "error",
      code: "HABIT_REVISION_CONFLICT",
    });
  });

  it("reloads a Habit by id", async () => {
    apiFetch.mockResolvedValue(habit);

    await expect(reloadHabit(habit.id)).resolves.toEqual({
      status: "success",
      habit,
    });

    expect(apiFetch).toHaveBeenCalledWith(`/habits/${habit.id}`);
  });

  it("rejects an invalid id when reloading", async () => {
    await expect(reloadHabit("not-a-uuid")).resolves.toEqual({
      status: "error",
      message: "Dữ liệu thói quen không hợp lệ.",
    });

    expect(apiFetch).not.toHaveBeenCalled();
  });

  it("archives an active Habit", async () => {
    const archived = { ...habit, state: "ARCHIVED", revision: 2 };
    apiFetch.mockResolvedValue(archived);

    await expect(
      changeHabitState({
        id: habit.id,
        expectedRevision: 1,
        action: "archive",
      }),
    ).resolves.toEqual({ status: "success", habit: archived });

    expect(apiFetch).toHaveBeenCalledWith(`/habits/${habit.id}/archive`, {
      method: "PATCH",
      body: JSON.stringify({ expectedRevision: 1 }),
    });

    expect(revalidatePath).toHaveBeenCalledWith("/habits");
    expect(revalidatePath).toHaveBeenCalledWith(`/habits/${habit.id}`);
  });

  it("restores an archived Habit", async () => {
    apiFetch.mockResolvedValue({ ...habit, state: "ACTIVE", revision: 3 });

    await changeHabitState({
      id: habit.id,
      expectedRevision: 2,
      action: "restore",
    });

    expect(apiFetch).toHaveBeenCalledWith(`/habits/${habit.id}/restore`, {
      method: "PATCH",
      body: JSON.stringify({ expectedRevision: 2 }),
    });
  });

  it("moves a Habit to Trash and redirects to the Trash list", async () => {
    apiFetch.mockResolvedValue({ ...habit, state: "TRASHED", revision: 2 });

    await trashHabit({ id: habit.id, expectedRevision: 1 });

    expect(apiFetch).toHaveBeenCalledWith(`/habits/${habit.id}/trash`, {
      method: "PATCH",
      body: JSON.stringify({ expectedRevision: 1 }),
    });
    expect(revalidatePath).toHaveBeenCalledWith("/habits");
    expect(redirect).toHaveBeenCalledWith("/habits?status=TRASHED");
  });

  it("stays put when moving to Trash fails", async () => {
    apiFetch.mockRejectedValue(
      new ApiError({
        kind: "conflict",
        status: 409,
        code: "HABIT_REVISION_CONFLICT",
        message: "conflict",
      }),
    );

    const result = await trashHabit({ id: habit.id, expectedRevision: 1 });

    expect(result).toMatchObject({
      status: "error",
      code: "HABIT_REVISION_CONFLICT",
    });
    expect(redirect).not.toHaveBeenCalled();
  });

  it("restores a Habit from Trash", async () => {
    apiFetch.mockResolvedValue({ ...habit, state: "ACTIVE", revision: 3 });

    await changeHabitState({
      id: habit.id,
      expectedRevision: 2,
      action: "untrash",
    });

    expect(apiFetch).toHaveBeenCalledWith(`/habits/${habit.id}/untrash`, {
      method: "PATCH",
      body: JSON.stringify({ expectedRevision: 2 }),
    });
  });

  it("deletes a Habit permanently with the revision in the query string", async () => {
    apiFetch.mockResolvedValue(undefined);

    await expect(
      deleteHabitPermanently({ id: habit.id, expectedRevision: 4 }),
    ).resolves.toEqual({ status: "success" });

    expect(apiFetch).toHaveBeenCalledWith(
      `/habits/${habit.id}?expectedRevision=4`,
      { method: "DELETE" },
    );
    expect(revalidatePath).toHaveBeenCalledWith("/habits");
  });

  it("rejects an invalid revision for lifecycle changes", async () => {
    await expect(
      changeHabitState({
        id: habit.id,
        expectedRevision: 0,
        action: "archive",
      }),
    ).resolves.toEqual({
      status: "error",
      message: "Dữ liệu thói quen không hợp lệ.",
    });

    expect(apiFetch).not.toHaveBeenCalled();
  });

  it("checks in a Habit for today", async () => {
    const today = {
      date: "2026-08-28",
      habitId: habit.id,
      checkedIn: true,
    };
    apiFetch.mockResolvedValueOnce(undefined).mockResolvedValueOnce(today);

    await expect(
      changeHabitCheckIn({ id: habit.id, action: "check-in" }),
    ).resolves.toEqual({ status: "success", today });

    expect(apiFetch).toHaveBeenNthCalledWith(
      1,
      `/habits/${habit.id}/check-ins/today`,
      { method: "PUT" },
    );
    expect(apiFetch).toHaveBeenNthCalledWith(
      2,
      `/habits/${habit.id}/check-ins/today`,
    );
    expect(revalidatePath).toHaveBeenCalledWith(`/habits/${habit.id}`);
  });

  it("undoes today's check-in", async () => {
    apiFetch.mockResolvedValueOnce(undefined).mockResolvedValueOnce({
      date: "2026-08-28",
      habitId: habit.id,
      checkedIn: false,
    });

    await changeHabitCheckIn({ id: habit.id, action: "undo" });

    expect(apiFetch).toHaveBeenNthCalledWith(
      1,
      `/habits/${habit.id}/check-ins/today`,
      { method: "DELETE" },
    );
  });

  it("rejects yesterday's schedule across local midnight without a write", async () => {
    const timeZone = "Asia/Ho_Chi_Minh";
    currentUser.mockResolvedValue({ timeZone });
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date("2026-12-14T16:59:00Z"));
      const expectedDay = {
        today: new Intl.DateTimeFormat("en-CA", { timeZone }).format(
          new Date(),
        ),
        timeZone,
      };
      vi.setSystemTime(new Date("2026-12-14T17:01:00Z"));
      const result = await changeHabitCheckIn({
        id: habit.id,
        action: "undo",
        expectedDay,
      });
      expect(result.status).toBe("error");
      expect(apiFetch).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });
  it.each(["UTC", "Asia/Ho_Chi_Minh"])(
    "rejects a stale day before mutation in %s",
    async (timeZone) => {
      currentUser.mockResolvedValue({ timeZone });
      const result = await changeHabitCheckIn({
        id: habit.id,
        action: "check-in",
        expectedDay: { today: "2020-01-01", timeZone: "UTC" },
      });
      expect(result.status).toBe("error");
      expect(apiFetch).not.toHaveBeenCalled();
    },
  );
  it("rejects an invalid id for check-in", async () => {
    await expect(
      changeHabitCheckIn({ id: "not-a-uuid", action: "check-in" }),
    ).resolves.toEqual({
      status: "error",
      message: "Dữ liệu thói quen không hợp lệ.",
    });

    expect(apiFetch).not.toHaveBeenCalled();
  });

  it("creates a QUIT Habit with a quitStartedAt", async () => {
    const quitHabit = {
      ...habit,
      type: "QUIT" as const,
      frequencyType: null,
      quitStartedAt: "2026-08-01",
    };
    apiFetch.mockResolvedValue(quitHabit);

    await expect(
      createHabit({
        type: "QUIT",
        title: "Bỏ hút thuốc",
        description: null,
        quitStartedAt: "2026-08-01",
      }),
    ).resolves.toEqual({ status: "success", habit: quitHabit });

    expect(apiFetch).toHaveBeenCalledWith("/habits", {
      method: "POST",
      body: JSON.stringify({
        title: "Bỏ hút thuốc",
        description: null,
        quitStartedAt: "2026-08-01",
        type: "QUIT",
      }),
    });
  });

  it("rejects a QUIT Habit with no quitStartedAt", async () => {
    await expect(
      createHabit({
        type: "QUIT",
        title: "Bỏ hút thuốc",
        description: null,
        quitStartedAt: "",
      }),
    ).resolves.toEqual({
      status: "error",
      message: "Dữ liệu thói quen không hợp lệ.",
    });

    expect(apiFetch).not.toHaveBeenCalled();
  });

  it("updates a QUIT Habit without sending the immutable type field", async () => {
    const quitHabit = {
      ...habit,
      type: "QUIT" as const,
      frequencyType: null,
      quitStartedAt: "2026-08-15",
    };
    apiFetch.mockResolvedValue(quitHabit);

    await expect(
      updateHabit({
        type: "QUIT",
        id: habit.id,
        title: habit.title,
        description: null,
        quitStartedAt: "2026-08-15",
        expectedRevision: 1,
      }),
    ).resolves.toEqual({ status: "success", habit: quitHabit });

    expect(apiFetch).toHaveBeenCalledWith(`/habits/${habit.id}`, {
      method: "PUT",
      body: JSON.stringify({
        title: habit.title,
        description: null,
        quitStartedAt: "2026-08-15",
        expectedRevision: 1,
      }),
    });
  });

  it("logs a relapse with a single request", async () => {
    apiFetch.mockResolvedValueOnce(undefined);

    await expect(logHabitRelapse(habit.id)).resolves.toEqual({
      status: "success",
    });

    expect(apiFetch).toHaveBeenCalledTimes(1);
    expect(apiFetch).toHaveBeenCalledWith(`/habits/${habit.id}/relapses`, {
      method: "POST",
    });
    expect(revalidatePath).toHaveBeenCalledWith(`/habits/${habit.id}`);
  });

  it("rejects an invalid id when logging a relapse", async () => {
    await expect(logHabitRelapse("not-a-uuid")).resolves.toEqual({
      status: "error",
      message: "Dữ liệu thói quen không hợp lệ.",
    });

    expect(apiFetch).not.toHaveBeenCalled();
  });

  it("does not log a relapse when the POST itself fails", async () => {
    apiFetch.mockRejectedValueOnce(
      new ApiError({
        kind: "unexpected",
        status: 500,
        code: "INTERNAL",
        message: "unsafe backend detail",
      }),
    );

    await expect(logHabitRelapse(habit.id)).resolves.toMatchObject({
      status: "error",
    });

    expect(apiFetch).toHaveBeenCalledTimes(1);
  });
});
