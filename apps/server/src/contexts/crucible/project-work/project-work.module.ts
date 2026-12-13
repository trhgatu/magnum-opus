import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';

import { PROJECT_WORK_ITEM_REPOSITORY } from './domain/ports/project-work-item.repository';
import { PrismaProjectWorkItemRepository } from './infrastructure/repositories/prisma-project-work-item.repository';
import {
  ChangeProjectWorkItemStatusHandler,
  CreateProjectWorkItemHandler,
  GetProjectWorkItemBoardHandler,
  GetProjectWorkItemHistoryHandler,
  ReorderProjectWorkItemBacklogHandler,
  UpdateProjectWorkItemHandler,
} from './application/project-work-item.handlers';
import { ProjectWorkItemService } from './application/project-work-item.service';
import { ProjectWorkItemController } from './presentation/controllers/project-work-item.controller';

const handlers = [
  CreateProjectWorkItemHandler,
  UpdateProjectWorkItemHandler,
  ChangeProjectWorkItemStatusHandler,
  ReorderProjectWorkItemBacklogHandler,
  GetProjectWorkItemBoardHandler,
  GetProjectWorkItemHistoryHandler,
];

@Module({
  imports: [CqrsModule],
  controllers: [ProjectWorkItemController],
  providers: [
    ProjectWorkItemService,
    {
      provide: PROJECT_WORK_ITEM_REPOSITORY,
      useClass: PrismaProjectWorkItemRepository,
    },
    ...handlers,
  ],
})
export class ProjectWorkModule {}
