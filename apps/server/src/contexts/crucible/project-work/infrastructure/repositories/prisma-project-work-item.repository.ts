import { Injectable } from '@nestjs/common';
import { Prisma, ProjectLifecycleState } from '@repo/database';
import type { ProjectWorkItemStatus } from '@repo/contracts';

import { PrismaService } from '@infrastructure/database/prisma.service';

import { ProjectWorkItem } from '../../domain/project-work-item.aggregate';
import {
  InvalidProjectWorkItemBacklogOrderException,
  ProjectWorkItemBacklogRevisionConflictException,
  ProjectWorkItemMutationNotAllowedException,
  ProjectWorkItemNotFoundException,
  ProjectWorkItemProjectNotFoundException,
  ProjectWorkItemRevisionConflictException,
} from '../../domain/exceptions';
import type {
  ProjectWorkItemBoardView,
  ProjectWorkItemHistoryView,
  ProjectWorkItemMutationView,
  ProjectWorkItemRepository,
  ProjectWorkItemView,
} from '../../domain/ports/project-work-item.repository';

type WorkItemRow = {
  id: string;
  projectId: string;
  ownerId: string;
  title: string;
  description: string | null;
  status: ProjectWorkItemStatus;
  blockedReason: string | null;
  position: number | null;
  revision: number;
  createdAt: Date;
  updatedAt: Date;
};

const STATUS_ORDER: ProjectWorkItemStatus[] = [
  'TODO',
  'IN_PROGRESS',
  'BLOCKED',
  'DONE',
  'CANCELED',
];

@Injectable()
export class PrismaProjectWorkItemRepository implements ProjectWorkItemRepository {
  constructor(private readonly prisma: PrismaService) {}

  public async findById(
    projectId: string,
    ownerId: string,
    workItemId: string,
  ): Promise<ProjectWorkItem | null> {
    const project = await this.prisma.project.findFirst({
      where: { id: projectId, ownerId },
      select: { id: true },
    });
    if (!project) {
      throw new ProjectWorkItemProjectNotFoundException(projectId);
    }

    const row = await this.prisma.projectWorkItem.findFirst({
      where: { id: workItemId, projectId, ownerId },
    });
    return row ? this.toDomain(row) : null;
  }

  public async listBoard(
    projectId: string,
    ownerId: string,
  ): Promise<ProjectWorkItemBoardView> {
    return this.prisma.$transaction(
      async (transaction) => {
        const project = await transaction.project.findFirst({
          where: { id: projectId, ownerId },
          select: { id: true },
        });
        if (!project) {
          throw new ProjectWorkItemProjectNotFoundException(projectId);
        }

        const [backlog, rows] = await Promise.all([
          transaction.projectWorkItemBacklog.findUnique({
            where: { projectId_ownerId: { projectId, ownerId } },
            select: { revision: true },
          }),
          transaction.projectWorkItem.findMany({
            where: { projectId, ownerId },
            orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
          }),
        ]);

        const items = rows
          .map((row) => this.toView(row))
          .sort((left, right) => {
            const statusDifference =
              STATUS_ORDER.indexOf(left.workItem.status) -
              STATUS_ORDER.indexOf(right.workItem.status);
            if (statusDifference !== 0) return statusDifference;
            if (left.position !== null && right.position !== null) {
              return left.position - right.position;
            }
            return (
              left.workItem.createdAt.getTime() -
              right.workItem.createdAt.getTime()
            );
          });

        return {
          projectId,
          backlogRevision: backlog?.revision ?? 1,
          items,
        };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
    );
  }

  public async create(
    workItem: ProjectWorkItem,
  ): Promise<ProjectWorkItemMutationView> {
    return this.prisma.$transaction(async (transaction) => {
      const backlogRevision = await this.lockMutableProjectAndBacklog(
        transaction,
        workItem.projectId,
        workItem.ownerId,
      );
      const count = await transaction.projectWorkItem.count({
        where: {
          projectId: workItem.projectId,
          ownerId: workItem.ownerId,
          status: 'TODO',
        },
      });
      const row = await transaction.projectWorkItem.create({
        data: {
          ...this.toPersistence(workItem),
          position: count + 1,
        },
      });
      const backlog = await this.incrementBacklogRevision(
        transaction,
        workItem.projectId,
        workItem.ownerId,
      );

      return {
        workItem: this.toDomain(row),
        position: row.position,
        backlogRevision: backlog.revision,
      };
    });
  }

  public async save(
    workItem: ProjectWorkItem,
    expectedRevision: number,
  ): Promise<ProjectWorkItemMutationView> {
    return this.prisma.$transaction(async (transaction) => {
      const backlogRevision = await this.lockMutableProjectAndBacklog(
        transaction,
        workItem.projectId,
        workItem.ownerId,
      );
      const current = await transaction.projectWorkItem.findFirst({
        where: {
          id: workItem.id,
          projectId: workItem.projectId,
          ownerId: workItem.ownerId,
        },
      });
      if (!current) {
        throw new ProjectWorkItemNotFoundException(workItem.id);
      }
      if (current.revision !== expectedRevision) {
        throw new ProjectWorkItemRevisionConflictException(
          workItem.id,
          expectedRevision,
        );
      }
      if (workItem.revision === expectedRevision) {
        return {
          workItem: this.toDomain(current),
          position: current.position,
          backlogRevision,
        };
      }

      const statusChanged = current.status !== workItem.status;
      const membershipChanged =
        (current.status === 'TODO') !== (workItem.status === 'TODO');
      let nextPosition = current.position;

      if (membershipChanged && current.status === 'TODO') {
        nextPosition = null;
      } else if (membershipChanged && workItem.status === 'TODO') {
        const todoCount = await transaction.projectWorkItem.count({
          where: {
            projectId: workItem.projectId,
            ownerId: workItem.ownerId,
            status: 'TODO',
          },
        });
        nextPosition = todoCount + 1;
      }

      const updated = await transaction.projectWorkItem.updateMany({
        where: {
          id: workItem.id,
          projectId: workItem.projectId,
          ownerId: workItem.ownerId,
          revision: expectedRevision,
        },
        data: {
          title: workItem.title,
          description: workItem.description,
          status: workItem.status,
          blockedReason: workItem.blockedReason,
          position: nextPosition,
          revision: workItem.revision,
          updatedAt: workItem.updatedAt,
        },
      });
      if (updated.count !== 1) {
        throw new ProjectWorkItemRevisionConflictException(
          workItem.id,
          expectedRevision,
        );
      }

      if (statusChanged) {
        await transaction.projectWorkItemTransition.create({
          data: {
            workItemId: workItem.id,
            projectId: workItem.projectId,
            ownerId: workItem.ownerId,
            fromStatus: current.status,
            toStatus: workItem.status,
            occurredAt: workItem.updatedAt,
          },
        });
      }

      if (membershipChanged) {
        if (current.status === 'TODO') {
          await this.renumberTodoItems(
            transaction,
            workItem.projectId,
            workItem.ownerId,
          );
        }
        const backlog = await this.incrementBacklogRevision(
          transaction,
          workItem.projectId,
          workItem.ownerId,
        );
        return {
          workItem,
          position: nextPosition,
          backlogRevision: backlog.revision,
        };
      }

      return {
        workItem,
        position: nextPosition,
        backlogRevision,
      };
    });
  }

  public async reorder(
    projectId: string,
    ownerId: string,
    expectedBacklogRevision: number,
    workItemIds: string[],
  ): Promise<ProjectWorkItemBoardView> {
    return this.prisma.$transaction(async (transaction) => {
      const revision = await this.lockMutableProjectAndBacklog(
        transaction,
        projectId,
        ownerId,
      );
      if (revision !== expectedBacklogRevision) {
        throw new ProjectWorkItemBacklogRevisionConflictException(
          expectedBacklogRevision,
        );
      }

      const currentIds = await this.todoItemIds(
        transaction,
        projectId,
        ownerId,
      );
      if (
        workItemIds.length !== currentIds.length ||
        new Set(workItemIds).size !== workItemIds.length ||
        workItemIds.some((id) => !currentIds.includes(id))
      ) {
        throw new InvalidProjectWorkItemBacklogOrderException();
      }
      if (workItemIds.every((id, index) => id === currentIds[index])) {
        return this.loadBoard(transaction, projectId, ownerId, revision);
      }

      await this.shiftTodoPositions(transaction, projectId, ownerId);
      await this.assignTodoPositions(
        transaction,
        projectId,
        ownerId,
        workItemIds,
      );
      const backlog = await this.incrementBacklogRevision(
        transaction,
        projectId,
        ownerId,
      );
      return this.loadBoard(transaction, projectId, ownerId, backlog.revision);
    });
  }

  public async listHistory(input: {
    projectId: string;
    ownerId: string;
    workItemId: string;
    page: number;
    limit: number;
  }): Promise<ProjectWorkItemHistoryView> {
    await this.ensureProjectExists(input.projectId, input.ownerId);
    const workItem = await this.prisma.projectWorkItem.findFirst({
      where: {
        id: input.workItemId,
        projectId: input.projectId,
        ownerId: input.ownerId,
      },
      select: { id: true },
    });
    if (!workItem) {
      throw new ProjectWorkItemNotFoundException(input.workItemId);
    }

    const where = {
      workItemId: input.workItemId,
      projectId: input.projectId,
      ownerId: input.ownerId,
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.projectWorkItemTransition.findMany({
        where,
        orderBy: [{ occurredAt: 'asc' }, { id: 'asc' }],
        skip: (input.page - 1) * input.limit,
        take: input.limit,
      }),
      this.prisma.projectWorkItemTransition.count({ where }),
    ]);

    return {
      data: data.map((transition) => ({
        id: transition.id,
        fromStatus: transition.fromStatus,
        toStatus: transition.toStatus,
        occurredAt: transition.occurredAt,
      })),
      total,
      page: input.page,
      limit: input.limit,
    };
  }

  private async ensureProjectExists(
    projectId: string,
    ownerId: string,
  ): Promise<void> {
    const project = await this.prisma.project.findFirst({
      where: { id: projectId, ownerId },
      select: { id: true },
    });
    if (!project) {
      throw new ProjectWorkItemProjectNotFoundException(projectId);
    }
  }

  private async lockMutableProjectAndBacklog(
    transaction: Prisma.TransactionClient,
    projectId: string,
    ownerId: string,
  ): Promise<number> {
    const projects = await transaction.$queryRaw<
      Array<{ lifecycle_state: ProjectLifecycleState }>
    >`
      SELECT "lifecycle_state"
      FROM "projects"
      WHERE "id" = ${projectId} AND "owner_id" = ${ownerId}
      FOR UPDATE
    `;
    const project = projects[0];
    if (!project) {
      throw new ProjectWorkItemProjectNotFoundException(projectId);
    }
    if (
      project.lifecycle_state === ProjectLifecycleState.STOPPED ||
      project.lifecycle_state === ProjectLifecycleState.COMPLETED
    ) {
      throw new ProjectWorkItemMutationNotAllowedException(
        project.lifecycle_state,
      );
    }

    await transaction.$executeRaw`
      INSERT INTO "project_work_item_backlogs"
        ("project_id", "owner_id", "revision", "created_at", "updated_at")
      VALUES (${projectId}, ${ownerId}, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      ON CONFLICT ("project_id", "owner_id") DO NOTHING
    `;
    const backlogs = await transaction.$queryRaw<Array<{ revision: number }>>`
      SELECT "revision"
      FROM "project_work_item_backlogs"
      WHERE "project_id" = ${projectId} AND "owner_id" = ${ownerId}
      FOR UPDATE
    `;
    const backlog = backlogs[0];
    if (!backlog) {
      throw new Error(`Backlog row is missing for Project ${projectId}`);
    }
    return backlog.revision;
  }

  private async incrementBacklogRevision(
    transaction: Prisma.TransactionClient,
    projectId: string,
    ownerId: string,
  ) {
    return transaction.projectWorkItemBacklog.update({
      where: { projectId_ownerId: { projectId, ownerId } },
      data: { revision: { increment: 1 } },
      select: { revision: true },
    });
  }

  private async todoItemIds(
    transaction: Prisma.TransactionClient,
    projectId: string,
    ownerId: string,
  ): Promise<string[]> {
    const items = await transaction.projectWorkItem.findMany({
      where: { projectId, ownerId, status: 'TODO' },
      orderBy: { position: 'asc' },
      select: { id: true },
    });
    return items.map((item) => item.id);
  }

  private async shiftTodoPositions(
    transaction: Prisma.TransactionClient,
    projectId: string,
    ownerId: string,
  ): Promise<void> {
    const maxPosition = await transaction.projectWorkItem.aggregate({
      where: { projectId, ownerId, status: 'TODO' },
      _max: { position: true },
    });
    const offset = (maxPosition._max.position ?? 0) + 1;
    if ((maxPosition._max.position ?? 0) + offset > 2_147_483_647) {
      throw new Error('Backlog position exceeds the PostgreSQL integer range');
    }
    await transaction.$executeRaw`
      UPDATE "project_work_items"
      SET "position" = "position" + ${offset}
      WHERE "project_id" = ${projectId}
        AND "owner_id" = ${ownerId}
        AND "status" = 'TODO'
    `;
  }

  private async assignTodoPositions(
    transaction: Prisma.TransactionClient,
    projectId: string,
    ownerId: string,
    workItemIds: string[],
  ): Promise<void> {
    if (workItemIds.length === 0) return;
    const cases = workItemIds.map(
      (id, index) => Prisma.sql`WHEN ${id} THEN ${index + 1}::integer`,
    );
    await transaction.$executeRaw(Prisma.sql`
      UPDATE "project_work_items"
      SET "position" = CASE "id" ${Prisma.join(cases, ' ')} END
      WHERE "project_id" = ${projectId}
        AND "owner_id" = ${ownerId}
        AND "status" = 'TODO'
        AND "id" IN (${Prisma.join(workItemIds)})
    `);
  }

  private async renumberTodoItems(
    transaction: Prisma.TransactionClient,
    projectId: string,
    ownerId: string,
  ): Promise<void> {
    const ids = await this.todoItemIds(transaction, projectId, ownerId);
    if (ids.length === 0) return;
    await this.shiftTodoPositions(transaction, projectId, ownerId);
    await this.assignTodoPositions(transaction, projectId, ownerId, ids);
  }

  private async loadBoard(
    transaction: Prisma.TransactionClient,
    projectId: string,
    ownerId: string,
    backlogRevision: number,
  ): Promise<ProjectWorkItemBoardView> {
    const rows = await transaction.projectWorkItem.findMany({
      where: { projectId, ownerId },
      orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
    });
    return {
      projectId,
      backlogRevision,
      items: rows
        .map((row) => this.toView(row))
        .sort((left, right) => {
          const statusDifference =
            STATUS_ORDER.indexOf(left.workItem.status) -
            STATUS_ORDER.indexOf(right.workItem.status);
          if (statusDifference !== 0) return statusDifference;
          if (left.position !== null && right.position !== null) {
            return left.position - right.position;
          }
          return (
            left.workItem.createdAt.getTime() -
            right.workItem.createdAt.getTime()
          );
        }),
    };
  }

  private toView(row: WorkItemRow): ProjectWorkItemView {
    return {
      workItem: this.toDomain(row),
      position: row.position,
    };
  }

  private toDomain(row: WorkItemRow): ProjectWorkItem {
    return ProjectWorkItem.rehydrate({
      id: row.id,
      projectId: row.projectId,
      ownerId: row.ownerId,
      title: row.title,
      description: row.description,
      status: row.status,
      blockedReason: row.blockedReason,
      revision: row.revision,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  private toPersistence(workItem: ProjectWorkItem) {
    const props = workItem.toPrimitives();
    return {
      id: props.id,
      projectId: props.projectId,
      ownerId: props.ownerId,
      title: props.title,
      description: props.description,
      status: props.status,
      blockedReason: props.blockedReason,
      revision: props.revision,
      createdAt: props.createdAt,
      updatedAt: props.updatedAt,
    };
  }
}
