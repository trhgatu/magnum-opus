import { outboxSerializerFor } from '@infrastructure/event-bus/outbox/testing/outbox-serializer.testing';
import { ProjectOutbox } from '../outbox/project.outbox';
import type { Project as PrismaProject } from '@repo/database';

import { Project } from '../../domain/project.aggregate';
import {
  PrismaProjectMapper,
  PrismaProjectWithCycles,
} from '../mappers/prisma-project.mapper';
import { PrismaProjectRepository } from './prisma-project.repository';

describe('PrismaProjectRepository', () => {
  const transactionClient = {
    project: {
      create: jest.fn(),
      updateMany: jest.fn(),
    },
    projectWorkItemBacklog: {
      create: jest.fn(),
    },
    projectCycle: {
      upsert: jest.fn(),
    },
    projectCycleOutcomeEntry: {
      createMany: jest.fn(),
    },
    projectLifecycleTransition: {
      createMany: jest.fn(),
    },
    outboxEvent: {
      createMany: jest.fn(),
    },
  };

  const projectModel = {
    create: jest.fn(),
    findFirst: jest.fn(),
    deleteMany: jest.fn(),
  };

  type TransactionCallback = (
    transaction: typeof transactionClient,
  ) => Promise<unknown>;

  const prisma = {
    project: projectModel,
    $transaction: jest.fn((callback: TransactionCallback) =>
      callback(transactionClient),
    ),
  };

  const repository = new PrismaProjectRepository(
    prisma as never,
    outboxSerializerFor(ProjectOutbox),
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const createProject = () =>
    Project.create({ ownerId: 'owner-id', title: 'Build Magnum Opus' });

  describe('create', () => {
    it('creates the Project and its empty Work Item backlog atomically', async () => {
      const project = createProject();

      await repository.create(project);

      expect(prisma.$transaction).toHaveBeenCalledTimes(1);
      expect(transactionClient.project.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          id: project.id,
          ownerId: 'owner-id',
          title: 'Build Magnum Opus',
          lifecycleState: 'NOT_STARTED',
          revision: 1,
        }),
      });
      expect(
        transactionClient.projectWorkItemBacklog.create,
      ).toHaveBeenCalledWith({
        data: {
          projectId: project.id,
          ownerId: 'owner-id',
        },
      });
    });
  });

  describe('update', () => {
    it('updates the Project row and upserts each Cycle atomically after Start', async () => {
      const project = createProject();
      project.start();

      transactionClient.project.updateMany.mockResolvedValue({ count: 1 });
      transactionClient.projectCycle.upsert.mockResolvedValue({});

      const updated = await repository.update(project, 1);

      expect(updated).toBe(true);
      expect(prisma.$transaction).toHaveBeenCalledTimes(1);

      expect(transactionClient.project.updateMany).toHaveBeenCalledWith({
        where: { id: project.id, ownerId: 'owner-id', revision: 1 },
        data: {
          title: 'Build Magnum Opus',
          description: null,
          lifecycleState: 'ACTIVE',
          revision: 2,
          updatedAt: project.updatedAt,
        },
      });

      const cycle = project.currentCycle!;
      expect(transactionClient.projectCycle.upsert).toHaveBeenCalledTimes(1);
      expect(transactionClient.projectCycle.upsert).toHaveBeenCalledWith({
        where: { id: cycle.id },
        create: {
          id: cycle.id,
          projectId: project.id,
          ownerId: 'owner-id',
          cycleNumber: 1,
          startedAt: cycle.startedAt,
          endedAt: null,
          endReason: null,
          closingNote: null,
          targetEndAt: null,
        },
        update: {
          endedAt: null,
          endReason: null,
          closingNote: null,
          targetEndAt: null,
        },
      });
      // No outcome yet → nothing to append.
      expect(
        transactionClient.projectCycleOutcomeEntry.createMany,
      ).not.toHaveBeenCalled();

      expect(
        transactionClient.projectLifecycleTransition.createMany,
      ).toHaveBeenCalledWith({
        data: [
          {
            projectId: project.id,
            cycleId: cycle.id,
            action: 'START',
            fromState: 'NOT_STARTED',
            toState: 'ACTIVE',
            occurredAt: expect.any(Date),
          },
        ],
      });
    });

    it('does not touch Cycles when the revision is stale', async () => {
      const project = createProject();
      project.start();

      transactionClient.project.updateMany.mockResolvedValue({ count: 0 });

      const updated = await repository.update(project, 1);

      expect(updated).toBe(false);
      expect(transactionClient.projectCycle.upsert).not.toHaveBeenCalled();
      expect(
        transactionClient.projectLifecycleTransition.createMany,
      ).not.toHaveBeenCalled();
    });

    it('upserts a closed Cycle by its stable id instead of deleting and recreating it', async () => {
      const project = createProject();
      project.start();
      const cycleId = project.currentCycle!.id;
      project.stop();

      transactionClient.project.updateMany.mockResolvedValue({ count: 1 });
      transactionClient.projectCycle.upsert.mockResolvedValue({});

      await repository.update(project, 2);

      expect(transactionClient.projectCycle.upsert).toHaveBeenCalledWith({
        where: { id: cycleId },
        create: expect.objectContaining({ id: cycleId }),
        update: {
          endedAt: project.cycles[0].endedAt,
          endReason: 'STOPPED',
          closingNote: null,
          targetEndAt: null,
        },
      });

      expect(
        transactionClient.projectLifecycleTransition.createMany,
      ).toHaveBeenCalledWith({
        data: [
          {
            projectId: project.id,
            cycleId,
            action: 'START',
            fromState: 'NOT_STARTED',
            toState: 'ACTIVE',
            occurredAt: expect.any(Date),
          },
          {
            projectId: project.id,
            cycleId,
            action: 'STOP',
            fromState: 'ACTIVE',
            toState: 'STOPPED',
            occurredAt: expect.any(Date),
          },
        ],
      });
    });

    // V1.1
    it('appends outcome entries after the Cycles, skipping ones already stored', async () => {
      const project = createProject();
      project.start();
      project.setIntendedOutcome('Đàn Canon in D');
      project.setIntendedOutcome('Đàn Für Elise rút gọn');
      project.setTargetEndAt('2026-09-30');
      const cycleId = project.currentCycle!.id;

      transactionClient.project.updateMany.mockResolvedValue({ count: 1 });
      transactionClient.projectCycle.upsert.mockResolvedValue({});

      await repository.update(project, 1);

      expect(transactionClient.projectCycle.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          update: expect.objectContaining({
            targetEndAt: new Date('2026-09-30T00:00:00.000Z'),
          }),
        }),
      );
      expect(
        transactionClient.projectCycleOutcomeEntry.createMany,
      ).toHaveBeenCalledWith({
        data: [
          {
            cycleId,
            sequence: 1,
            outcome: 'Đàn Canon in D',
            setAt: expect.any(Date),
          },
          {
            cycleId,
            sequence: 2,
            outcome: 'Đàn Für Elise rút gọn',
            setAt: expect.any(Date),
          },
        ],
        // Entries are immutable: existing (cycleId, sequence) rows stay as is.
        skipDuplicates: true,
      });

      // The entry FK needs the Cycle row first.
      const upsertOrder =
        transactionClient.projectCycle.upsert.mock.invocationCallOrder[0];
      const entryOrder =
        transactionClient.projectCycleOutcomeEntry.createMany.mock
          .invocationCallOrder[0];
      expect(upsertOrder).toBeLessThan(entryOrder);
    });

    it('stores the closing note on the Cycle closed by Complete', async () => {
      const project = createProject();
      project.start();
      project.complete('  Xong sớm  ');

      transactionClient.project.updateMany.mockResolvedValue({ count: 1 });
      transactionClient.projectCycle.upsert.mockResolvedValue({});

      await repository.update(project, 1);

      expect(transactionClient.projectCycle.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          update: expect.objectContaining({ closingNote: 'Xong sớm' }),
        }),
      );
    });
  });

  describe('cycle closed event', () => {
    beforeEach(() => {
      transactionClient.project.updateMany.mockResolvedValue({ count: 1 });
      transactionClient.projectCycle.upsert.mockResolvedValue({});
    });

    it('writes ProjectCycleClosed to the outbox in the same transaction as the close', async () => {
      const project = createProject();
      project.start();
      const cycleId = project.currentCycle!.id;
      project.complete();

      await repository.update(project, 1);

      expect(prisma.$transaction).toHaveBeenCalledTimes(1);
      expect(transactionClient.outboxEvent.createMany).toHaveBeenCalledWith({
        data: [
          expect.objectContaining({
            type: 'crucible.project.cycle-closed.v1',
            aggregateId: project.id,
            payload: expect.objectContaining({
              projectId: project.id,
              ownerId: 'owner-id',
              cycleId,
              endReason: 'COMPLETED',
            }),
          }),
        ],
      });
    });

    it('writes nothing to the outbox when no cycle closes', async () => {
      const project = createProject();
      project.start();

      await repository.update(project, 1);

      expect(transactionClient.outboxEvent.createMany).not.toHaveBeenCalled();
    });

    it('writes nothing when the revision is stale', async () => {
      transactionClient.project.updateMany.mockResolvedValue({ count: 0 });
      const project = createProject();
      project.start();
      project.stop();

      await repository.update(project, 1);

      expect(transactionClient.outboxEvent.createMany).not.toHaveBeenCalled();
    });
  });

  describe('findByIdForOwner', () => {
    it('loads an owned Project together with its ordered Cycles', async () => {
      projectModel.findFirst.mockResolvedValue(rawProjectWithCycles());

      const project = await repository.findByIdForOwner(
        'project-id',
        'owner-id',
      );

      expect(projectModel.findFirst).toHaveBeenCalledWith({
        where: { id: 'project-id', ownerId: 'owner-id' },
        include: PrismaProjectMapper.include,
      });

      expect(project?.lifecycleState).toBe('ACTIVE');
      expect(project?.cycles).toHaveLength(1);
    });

    it('returns null when no owned Project exists', async () => {
      projectModel.findFirst.mockResolvedValue(null);

      expect(
        await repository.findByIdForOwner('project-id', 'different-owner'),
      ).toBeNull();
    });
  });

  describe('deletePermanently', () => {
    it('deletes the owned Project at the expected revision', async () => {
      projectModel.deleteMany.mockResolvedValue({ count: 1 });

      const deleted = await repository.deletePermanently(
        'project-id',
        'owner-id',
        1,
      );

      expect(deleted).toBe(true);
      expect(projectModel.deleteMany).toHaveBeenCalledWith({
        where: { id: 'project-id', ownerId: 'owner-id', revision: 1 },
      });
    });

    it('returns false when the revision no longer matches', async () => {
      projectModel.deleteMany.mockResolvedValue({ count: 0 });

      expect(
        await repository.deletePermanently('project-id', 'owner-id', 1),
      ).toBe(false);
    });
  });
});

function rawProjectWithCycles(): PrismaProjectWithCycles {
  const base: PrismaProject = {
    id: 'project-id',
    ownerId: 'owner-id',
    title: 'Build Magnum Opus',
    description: null,
    lifecycleState: 'ACTIVE',
    revision: 2,
    createdAt: new Date('2026-08-20T10:00:00.000Z'),
    updatedAt: new Date('2026-08-21T10:00:00.000Z'),
  };

  return {
    ...base,
    cycles: [
      {
        id: 'cycle-1',
        projectId: 'project-id',
        ownerId: 'owner-id',
        cycleNumber: 1,
        startedAt: new Date('2026-08-20T10:00:00.000Z'),
        endedAt: null,
        endReason: null,
        closingNote: null,
        targetEndAt: null,
        createdAt: new Date('2026-08-20T10:00:00.000Z'),
        updatedAt: new Date('2026-08-20T10:00:00.000Z'),
        outcomeEntries: [],
      },
    ],
  };
}
