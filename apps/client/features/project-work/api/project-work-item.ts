import "server-only";

import type { ProjectWorkItemBoardResponse } from "@repo/contracts";

import { apiFetch } from "@/lib/api";

export function getProjectWorkItems(
  projectId: string,
): Promise<ProjectWorkItemBoardResponse> {
  return apiFetch<ProjectWorkItemBoardResponse>(
    `/projects/${projectId}/work-items`,
  );
}
