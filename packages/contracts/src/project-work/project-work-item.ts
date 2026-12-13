export const PROJECT_WORK_ITEM_STATUSES = [
  'TODO',
  'IN_PROGRESS',
  'BLOCKED',
  'DONE',
  'CANCELED',
] as const;

export type ProjectWorkItemStatus = (typeof PROJECT_WORK_ITEM_STATUSES)[number];

export interface ProjectWorkItemResponse {
  id: string;
  projectId: string;
  title: string;
  description: string | null;
  status: ProjectWorkItemStatus;
  blockedReason: string | null;
  position: number | null;
  revision: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectWorkItemBoardResponse {
  projectId: string;
  backlogRevision: number;
  items: ProjectWorkItemResponse[];
}

export interface ProjectWorkItemMutationResponse {
  workItem: ProjectWorkItemResponse;
  backlogRevision: number;
}

export interface ProjectWorkItemTransitionResponse {
  id: string;
  fromStatus: ProjectWorkItemStatus;
  toStatus: ProjectWorkItemStatus;
  occurredAt: string;
}

export interface ProjectWorkItemHistoryResponse {
  data: ProjectWorkItemTransitionResponse[];
  total: number;
  page: number;
  limit: number;
}
