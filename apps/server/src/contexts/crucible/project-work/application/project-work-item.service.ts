import { Inject, Injectable } from '@nestjs/common';

import { DomainException } from '@shared/domain/exceptions/domain.exception';
import { Result } from '@shared/domain/result';

import { ProjectWorkItem } from '../domain/project-work-item.aggregate';
import {
  ProjectWorkItemNotFoundException,
  ProjectWorkItemRevisionConflictException,
} from '../domain/exceptions';
import {
  PROJECT_WORK_ITEM_REPOSITORY,
  type ProjectWorkItemRepository,
  type ProjectWorkItemBoardView,
  type ProjectWorkItemHistoryView,
  type ProjectWorkItemMutationView,
} from '../domain/ports/project-work-item.repository';

@Injectable()
export class ProjectWorkItemService {
  constructor(
    @Inject(PROJECT_WORK_ITEM_REPOSITORY)
    private readonly repository: ProjectWorkItemRepository,
  ) {}

  public create(input: {
    projectId: string;
    ownerId: string;
    title: string;
    description?: string | null;
  }): Promise<Result<ProjectWorkItemMutationView, DomainException>> {
    return this.run(() =>
      this.repository.create(
        ProjectWorkItem.create({
          projectId: input.projectId,
          ownerId: input.ownerId,
          title: input.title,
          description: input.description,
        }),
      ),
    );
  }

  public update(input: {
    projectId: string;
    ownerId: string;
    workItemId: string;
    expectedRevision: number;
    title: string;
    description: string | null;
  }): Promise<Result<ProjectWorkItemMutationView, DomainException>> {
    return this.run(async () => {
      const workItem = await this.getWorkItem(input);
      this.ensureRevision(workItem, input.expectedRevision);
      workItem.updateContent({
        title: input.title,
        description: input.description,
      });
      return this.repository.save(workItem, input.expectedRevision);
    });
  }

  public changeStatus(input: {
    projectId: string;
    ownerId: string;
    workItemId: string;
    expectedRevision: number;
    status: ProjectWorkItem['status'];
    blockedReason?: string | null;
  }): Promise<Result<ProjectWorkItemMutationView, DomainException>> {
    return this.run(async () => {
      const workItem = await this.getWorkItem(input);
      this.ensureRevision(workItem, input.expectedRevision);
      workItem.changeStatus(input.status, input.blockedReason);
      return this.repository.save(workItem, input.expectedRevision);
    });
  }

  public reorder(input: {
    projectId: string;
    ownerId: string;
    expectedBacklogRevision: number;
    workItemIds: string[];
  }): Promise<Result<ProjectWorkItemBoardView, DomainException>> {
    return this.run(() =>
      this.repository.reorder(
        input.projectId,
        input.ownerId,
        input.expectedBacklogRevision,
        input.workItemIds,
      ),
    );
  }

  public listBoard(input: {
    projectId: string;
    ownerId: string;
  }): Promise<Result<ProjectWorkItemBoardView, DomainException>> {
    return this.run(() =>
      this.repository.listBoard(input.projectId, input.ownerId),
    );
  }

  public listHistory(input: {
    projectId: string;
    ownerId: string;
    workItemId: string;
    page: number;
    limit: number;
  }): Promise<Result<ProjectWorkItemHistoryView, DomainException>> {
    return this.run(() => this.repository.listHistory(input));
  }

  private async getWorkItem(input: {
    projectId: string;
    ownerId: string;
    workItemId: string;
  }): Promise<ProjectWorkItem> {
    const workItem = await this.repository.findById(
      input.projectId,
      input.ownerId,
      input.workItemId,
    );
    if (!workItem) {
      throw new ProjectWorkItemNotFoundException(input.workItemId);
    }
    return workItem;
  }

  private ensureRevision(
    workItem: ProjectWorkItem,
    expectedRevision: number,
  ): void {
    if (workItem.revision !== expectedRevision) {
      throw new ProjectWorkItemRevisionConflictException(
        workItem.id,
        expectedRevision,
      );
    }
  }

  private async run<T>(
    operation: () => Promise<T>,
  ): Promise<Result<T, DomainException>> {
    try {
      return Result.ok(await operation());
    } catch (error: unknown) {
      if (error instanceof DomainException) {
        return Result.fail(error);
      }
      throw error;
    }
  }
}
