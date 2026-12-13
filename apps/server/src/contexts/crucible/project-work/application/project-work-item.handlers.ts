import { CommandHandler, QueryHandler } from '@nestjs/cqrs';

import { ProjectWorkItemService } from './project-work-item.service';
import {
  ChangeProjectWorkItemStatusCommand,
  CreateProjectWorkItemCommand,
  GetProjectWorkItemBoardQuery,
  GetProjectWorkItemHistoryQuery,
  ReorderProjectWorkItemBacklogCommand,
  UpdateProjectWorkItemCommand,
} from './project-work-item.messages';

@CommandHandler(CreateProjectWorkItemCommand)
export class CreateProjectWorkItemHandler {
  constructor(private readonly service: ProjectWorkItemService) {}

  execute(command: CreateProjectWorkItemCommand) {
    return this.service.create(command);
  }
}

@CommandHandler(UpdateProjectWorkItemCommand)
export class UpdateProjectWorkItemHandler {
  constructor(private readonly service: ProjectWorkItemService) {}

  execute(command: UpdateProjectWorkItemCommand) {
    return this.service.update(command);
  }
}

@CommandHandler(ChangeProjectWorkItemStatusCommand)
export class ChangeProjectWorkItemStatusHandler {
  constructor(private readonly service: ProjectWorkItemService) {}

  execute(command: ChangeProjectWorkItemStatusCommand) {
    return this.service.changeStatus(command);
  }
}

@CommandHandler(ReorderProjectWorkItemBacklogCommand)
export class ReorderProjectWorkItemBacklogHandler {
  constructor(private readonly service: ProjectWorkItemService) {}

  execute(command: ReorderProjectWorkItemBacklogCommand) {
    return this.service.reorder(command);
  }
}

@QueryHandler(GetProjectWorkItemBoardQuery)
export class GetProjectWorkItemBoardHandler {
  constructor(private readonly service: ProjectWorkItemService) {}

  execute(query: GetProjectWorkItemBoardQuery) {
    return this.service.listBoard(query);
  }
}

@QueryHandler(GetProjectWorkItemHistoryQuery)
export class GetProjectWorkItemHistoryHandler {
  constructor(private readonly service: ProjectWorkItemService) {}

  execute(query: GetProjectWorkItemHistoryQuery) {
    return this.service.listHistory(query);
  }
}
