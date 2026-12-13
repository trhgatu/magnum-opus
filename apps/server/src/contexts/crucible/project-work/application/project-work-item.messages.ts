import type { ProjectWorkItemStatus } from '@repo/contracts';

export class CreateProjectWorkItemCommand {
  constructor(
    public readonly projectId: string,
    public readonly ownerId: string,
    public readonly title: string,
    public readonly description?: string | null,
  ) {}
}

export class UpdateProjectWorkItemCommand {
  constructor(
    public readonly projectId: string,
    public readonly ownerId: string,
    public readonly workItemId: string,
    public readonly expectedRevision: number,
    public readonly title: string,
    public readonly description: string | null,
  ) {}
}

export class ChangeProjectWorkItemStatusCommand {
  constructor(
    public readonly projectId: string,
    public readonly ownerId: string,
    public readonly workItemId: string,
    public readonly expectedRevision: number,
    public readonly status: ProjectWorkItemStatus,
    public readonly blockedReason?: string | null,
  ) {}
}

export class ReorderProjectWorkItemBacklogCommand {
  constructor(
    public readonly projectId: string,
    public readonly ownerId: string,
    public readonly expectedBacklogRevision: number,
    public readonly workItemIds: string[],
  ) {}
}

export class GetProjectWorkItemBoardQuery {
  constructor(
    public readonly projectId: string,
    public readonly ownerId: string,
  ) {}
}

export class GetProjectWorkItemHistoryQuery {
  constructor(
    public readonly projectId: string,
    public readonly ownerId: string,
    public readonly workItemId: string,
    public readonly page: number,
    public readonly limit: number,
  ) {}
}
