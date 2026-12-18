import { ProjectOutbox } from './infrastructure/outbox/project.outbox';
import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';

import {
  CompleteProjectHandler,
  CreateProjectHandler,
  DeleteProjectHandler,
  PauseProjectHandler,
  ReopenProjectHandler,
  ResumeProjectHandler,
  SetIntendedOutcomeHandler,
  StartProjectHandler,
  StopProjectHandler,
  UpdateProjectHandler,
  SetTargetEndDateHandler,
} from './application/commands/handlers';

import {
  GetProjectHandler,
  GetProjectsHandler,
  GetFocusProjectHandler,
} from './application/queries/handlers';

import { PROJECT_READER } from './application/ports/project-reader.port';
import { ProjectMutationService } from './application/services';
import { PROJECT_REPOSITORY } from './domain/ports/project.repository';
import { PrismaProjectReader } from './infrastructure/readers/prisma-project.reader';
import { PrismaProjectRepository } from './infrastructure/repositories/prisma-project.repository';
import { ProjectController } from './presentation/controllers/project.controller';

const commandHandlers = [
  CreateProjectHandler,
  UpdateProjectHandler,
  StartProjectHandler,
  PauseProjectHandler,
  ResumeProjectHandler,
  StopProjectHandler,
  CompleteProjectHandler,
  ReopenProjectHandler,
  SetIntendedOutcomeHandler,
  SetTargetEndDateHandler,
  DeleteProjectHandler,
];
const queryHandlers = [
  GetProjectHandler,
  GetProjectsHandler,
  GetFocusProjectHandler,
];

@Module({
  imports: [CqrsModule],
  controllers: [ProjectController],
  providers: [
    ProjectOutbox,
    {
      provide: PROJECT_REPOSITORY,
      useClass: PrismaProjectRepository,
    },
    {
      provide: PROJECT_READER,
      useClass: PrismaProjectReader,
    },
    ProjectMutationService,
    ...commandHandlers,
    ...queryHandlers,
  ],
})
export class ProjectModule {}
