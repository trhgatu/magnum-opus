"use server";

import {
  PROJECT_WORK_ITEM_STATUSES,
  type ProjectWorkItemBoardResponse,
  type ProjectWorkItemHistoryResponse,
  type ProjectWorkItemMutationResponse,
  type ProjectWorkItemStatus,
} from "@repo/contracts";
import { revalidatePath } from "next/cache";

import { apiFetch, type MutationError, toMutationError } from "@/lib/api";
import { validId, validRevision } from "@/lib/validation";

export type ProjectWorkItemActionResult =
  | {
      status: "success";
      result: ProjectWorkItemBoardResponse | ProjectWorkItemMutationResponse;
    }
  | MutationError;

const isStatus = (value: unknown): value is ProjectWorkItemStatus =>
  typeof value === "string" &&
  (PROJECT_WORK_ITEM_STATUSES as readonly string[]).includes(value);

const normalizeTitle = (value: unknown): string | null => {
  if (typeof value !== "string") return null;
  const title = value.trim();
  return title && [...title].length <= 200 ? title : null;
};

const normalizeNullableText = (value: unknown): string | null | undefined => {
  if (value === null) return null;
  if (typeof value !== "string") return undefined;
  return value.trim() || null;
};

const mutationSucceeded = (
  projectId: string,
  result: ProjectWorkItemBoardResponse | ProjectWorkItemMutationResponse,
): ProjectWorkItemActionResult => {
  revalidatePath(`/projects/${projectId}`);
  return { status: "success", result };
};

export async function createProjectWorkItem(input: {
  projectId: string;
  title: string;
  description?: string | null;
}): Promise<ProjectWorkItemActionResult> {
  const title = normalizeTitle(input.title);
  const description = normalizeNullableText(input.description ?? null);
  if (!validId(input.projectId) || !title || description === undefined) {
    return { status: "error", message: "Dữ liệu công việc không hợp lệ." };
  }

  try {
    const result = await apiFetch<ProjectWorkItemMutationResponse>(
      `/projects/${input.projectId}/work-items`,
      {
        method: "POST",
        body: JSON.stringify({ title, description }),
      },
    );
    return mutationSucceeded(input.projectId, result);
  } catch (error) {
    return workItemError(error);
  }
}

function workItemError(error: unknown): MutationError {
  const failure = toMutationError(error);
  if (failure.code === "PROJECT_WORK_ITEM_REVISION_CONFLICT") {
    return {
      ...failure,
      message:
        "Công việc đã thay đổi ở nơi khác. Hãy sao chép phần chưa lưu trước khi tải lại trang để xem bản mới nhất.",
    };
  }
  if (failure.code === "PROJECT_WORK_ITEM_BACKLOG_REVISION_CONFLICT") {
    return {
      ...failure,
      message:
        "Danh sách công việc đã thay đổi. Hãy tải lại trang trước khi sắp xếp lại.",
    };
  }
  return failure;
}

export async function updateProjectWorkItem(input: {
  projectId: string;
  workItemId: string;
  expectedRevision: number;
  title: string;
  description: string | null;
}): Promise<ProjectWorkItemActionResult> {
  const title = normalizeTitle(input.title);
  const description = normalizeNullableText(input.description);
  if (
    !validId(input.projectId) ||
    !validId(input.workItemId) ||
    !validRevision(input.expectedRevision) ||
    !title ||
    description === undefined
  ) {
    return { status: "error", message: "Dữ liệu công việc không hợp lệ." };
  }

  try {
    const result = await apiFetch<ProjectWorkItemMutationResponse>(
      `/projects/${input.projectId}/work-items/${input.workItemId}`,
      {
        method: "PUT",
        body: JSON.stringify({
          expectedRevision: input.expectedRevision,
          title,
          description,
        }),
      },
    );
    return mutationSucceeded(input.projectId, result);
  } catch (error) {
    return workItemError(error);
  }
}

export async function changeProjectWorkItemStatus(input: {
  projectId: string;
  workItemId: string;
  expectedRevision: number;
  status: ProjectWorkItemStatus;
  blockedReason?: string | null;
}): Promise<ProjectWorkItemActionResult> {
  const blockedReason =
    input.blockedReason === undefined
      ? undefined
      : normalizeNullableText(input.blockedReason);
  const invalidBlockedReason =
    input.blockedReason !== undefined && blockedReason === undefined;
  if (
    !validId(input.projectId) ||
    !validId(input.workItemId) ||
    !validRevision(input.expectedRevision) ||
    !isStatus(input.status) ||
    invalidBlockedReason ||
    (input.status !== "BLOCKED" &&
      blockedReason !== undefined &&
      blockedReason !== null)
  ) {
    return { status: "error", message: "Dữ liệu công việc không hợp lệ." };
  }

  try {
    const result = await apiFetch<ProjectWorkItemMutationResponse>(
      `/projects/${input.projectId}/work-items/${input.workItemId}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({
          expectedRevision: input.expectedRevision,
          status: input.status,
          ...(input.status === "BLOCKED" ? { blockedReason } : {}),
        }),
      },
    );
    return mutationSucceeded(input.projectId, result);
  } catch (error) {
    return workItemError(error);
  }
}

export async function reorderProjectWorkItemBacklog(input: {
  projectId: string;
  expectedBacklogRevision: number;
  workItemIds: string[];
}): Promise<ProjectWorkItemActionResult> {
  if (
    !validId(input.projectId) ||
    !validRevision(input.expectedBacklogRevision) ||
    !Array.isArray(input.workItemIds) ||
    input.workItemIds.some((id) => !validId(id)) ||
    new Set(input.workItemIds).size !== input.workItemIds.length
  ) {
    return { status: "error", message: "Thứ tự backlog không hợp lệ." };
  }

  try {
    const result = await apiFetch<ProjectWorkItemBoardResponse>(
      `/projects/${input.projectId}/work-items/backlog/order`,
      {
        method: "PUT",
        body: JSON.stringify({
          expectedBacklogRevision: input.expectedBacklogRevision,
          workItemIds: input.workItemIds,
        }),
      },
    );
    return mutationSucceeded(input.projectId, result);
  } catch (error) {
    return workItemError(error);
  }
}

export async function getProjectWorkItemHistory(input: {
  projectId: string;
  workItemId: string;
  page?: number;
  limit?: number;
}): Promise<ProjectWorkItemHistoryResponse | MutationError> {
  const page = input.page ?? 1;
  const limit = input.limit ?? 20;
  if (
    !validId(input.projectId) ||
    !validId(input.workItemId) ||
    !Number.isInteger(page) ||
    page < 1 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 100
  ) {
    return { status: "error", message: "Dữ liệu lịch sử không hợp lệ." };
  }

  try {
    return await apiFetch<ProjectWorkItemHistoryResponse>(
      `/projects/${input.projectId}/work-items/${input.workItemId}/history?page=${page}&limit=${limit}`,
    );
  } catch (error) {
    return workItemError(error);
  }
}
