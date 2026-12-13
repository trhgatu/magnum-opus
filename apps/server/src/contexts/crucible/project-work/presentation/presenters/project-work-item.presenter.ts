import type {
  ProjectWorkItemBoardResponse,
  ProjectWorkItemHistoryResponse,
  ProjectWorkItemMutationResponse,
  ProjectWorkItemResponse,
} from '@repo/contracts';

import type {
  ProjectWorkItemBoardView,
  ProjectWorkItemHistoryView,
  ProjectWorkItemMutationView,
  ProjectWorkItemView,
} from '../../domain/ports/project-work-item.repository';

export class ProjectWorkItemPresenter {
  public static toResponse(view: ProjectWorkItemView): ProjectWorkItemResponse {
    const workItem = view.workItem;
    return {
      id: workItem.id,
      projectId: workItem.projectId,
      title: workItem.title,
      description: workItem.description,
      status: workItem.status,
      blockedReason: workItem.blockedReason,
      position: view.position,
      revision: workItem.revision,
      createdAt: workItem.createdAt.toISOString(),
      updatedAt: workItem.updatedAt.toISOString(),
    };
  }

  public static toBoardResponse(
    board: ProjectWorkItemBoardView,
  ): ProjectWorkItemBoardResponse {
    return {
      projectId: board.projectId,
      backlogRevision: board.backlogRevision,
      items: board.items.map((item) => this.toResponse(item)),
    };
  }

  public static toMutationResponse(
    view: ProjectWorkItemMutationView,
  ): ProjectWorkItemMutationResponse {
    return {
      workItem: this.toResponse(view),
      backlogRevision: view.backlogRevision,
    };
  }

  public static toHistoryResponse(
    history: ProjectWorkItemHistoryView,
  ): ProjectWorkItemHistoryResponse {
    return {
      data: history.data.map((transition) => ({
        id: transition.id,
        fromStatus: transition.fromStatus,
        toStatus: transition.toStatus,
        occurredAt: transition.occurredAt.toISOString(),
      })),
      total: history.total,
      page: history.page,
      limit: history.limit,
    };
  }
}
