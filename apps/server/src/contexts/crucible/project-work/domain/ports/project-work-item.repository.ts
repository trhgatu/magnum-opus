import type { ProjectWorkItemStatus } from '@repo/contracts';

import type { ProjectWorkItem } from '../project-work-item.aggregate';

export interface ProjectWorkItemView {
  workItem: ProjectWorkItem;
  position: number | null;
}

export interface ProjectWorkItemBoardView {
  projectId: string;
  backlogRevision: number;
  items: ProjectWorkItemView[];
}

export interface ProjectWorkItemMutationView {
  workItem: ProjectWorkItem;
  position: number | null;
  backlogRevision: number;
}

export interface ProjectWorkItemTransitionView {
  id: string;
  fromStatus: ProjectWorkItemStatus;
  toStatus: ProjectWorkItemStatus;
  occurredAt: Date;
}

export interface ProjectWorkItemHistoryView {
  data: ProjectWorkItemTransitionView[];
  total: number;
  page: number;
  limit: number;
}

export const PROJECT_WORK_ITEM_REPOSITORY = Symbol(
  'PROJECT_WORK_ITEM_REPOSITORY',
);

export interface ProjectWorkItemRepository {
  findById(
    projectId: string,
    ownerId: string,
    workItemId: string,
  ): Promise<ProjectWorkItem | null>;

  listBoard(
    projectId: string,
    ownerId: string,
  ): Promise<ProjectWorkItemBoardView>;

  create(workItem: ProjectWorkItem): Promise<ProjectWorkItemMutationView>;

  save(
    workItem: ProjectWorkItem,
    expectedRevision: number,
  ): Promise<ProjectWorkItemMutationView>;

  reorder(
    projectId: string,
    ownerId: string,
    expectedBacklogRevision: number,
    workItemIds: string[],
  ): Promise<ProjectWorkItemBoardView>;

  listHistory(input: {
    projectId: string;
    ownerId: string;
    workItemId: string;
    page: number;
    limit: number;
  }): Promise<ProjectWorkItemHistoryView>;
}
