import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { GetUser } from '@presentation/decorators';
import { JwtAuthGuard } from '@presentation/guards';

import {
  ChangeProjectWorkItemStatusCommand,
  CreateProjectWorkItemCommand,
  GetProjectWorkItemBoardQuery,
  GetProjectWorkItemHistoryQuery,
  ReorderProjectWorkItemBacklogCommand,
  UpdateProjectWorkItemCommand,
} from '../../application/project-work-item.messages';
import {
  ChangeProjectWorkItemStatusDto,
  CreateProjectWorkItemDto,
  GetProjectWorkItemHistoryQueryDto,
  ReorderProjectWorkItemBacklogDto,
  UpdateProjectWorkItemDto,
} from '../dtos/project-work-item.dto';
import { ProjectWorkItemPresenter } from '../presenters/project-work-item.presenter';

@ApiTags('Project Work Items')
@ApiBearerAuth()
@Controller('projects')
@UseGuards(JwtAuthGuard)
export class ProjectWorkItemController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get(':projectId/work-items')
  @ApiOperation({ summary: 'List Work Items and backlog for a Project' })
  public async list(
    @GetUser('id') ownerId: string,
    @Param('projectId', new ParseUUIDPipe()) projectId: string,
  ) {
    const result = await this.queryBus.execute(
      new GetProjectWorkItemBoardQuery(projectId, ownerId),
    );
    return ProjectWorkItemPresenter.toBoardResponse(result.unwrap());
  }

  @Post(':projectId/work-items')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a Work Item in a Project' })
  public async create(
    @GetUser('id') ownerId: string,
    @Param('projectId', new ParseUUIDPipe()) projectId: string,
    @Body() body: CreateProjectWorkItemDto,
  ) {
    const result = await this.commandBus.execute(
      new CreateProjectWorkItemCommand(
        projectId,
        ownerId,
        body.title,
        body.description,
      ),
    );
    return ProjectWorkItemPresenter.toMutationResponse(result.unwrap());
  }

  @Put(':projectId/work-items/:workItemId')
  @ApiOperation({ summary: 'Update Work Item title and description' })
  public async update(
    @GetUser('id') ownerId: string,
    @Param('projectId', new ParseUUIDPipe()) projectId: string,
    @Param('workItemId', new ParseUUIDPipe()) workItemId: string,
    @Body() body: UpdateProjectWorkItemDto,
  ) {
    const result = await this.commandBus.execute(
      new UpdateProjectWorkItemCommand(
        projectId,
        ownerId,
        workItemId,
        body.expectedRevision,
        body.title,
        body.description,
      ),
    );
    return ProjectWorkItemPresenter.toMutationResponse(result.unwrap());
  }

  @Patch(':projectId/work-items/:workItemId/status')
  @ApiOperation({ summary: 'Change Work Item status' })
  public async changeStatus(
    @GetUser('id') ownerId: string,
    @Param('projectId', new ParseUUIDPipe()) projectId: string,
    @Param('workItemId', new ParseUUIDPipe()) workItemId: string,
    @Body() body: ChangeProjectWorkItemStatusDto,
  ) {
    const result = await this.commandBus.execute(
      new ChangeProjectWorkItemStatusCommand(
        projectId,
        ownerId,
        workItemId,
        body.expectedRevision,
        body.status,
        body.blockedReason,
      ),
    );
    return ProjectWorkItemPresenter.toMutationResponse(result.unwrap());
  }

  @Put(':projectId/work-items/backlog/order')
  @ApiOperation({ summary: 'Replace the ordered TODO backlog' })
  public async reorder(
    @GetUser('id') ownerId: string,
    @Param('projectId', new ParseUUIDPipe()) projectId: string,
    @Body() body: ReorderProjectWorkItemBacklogDto,
  ) {
    const result = await this.commandBus.execute(
      new ReorderProjectWorkItemBacklogCommand(
        projectId,
        ownerId,
        body.expectedBacklogRevision,
        body.workItemIds,
      ),
    );
    return ProjectWorkItemPresenter.toBoardResponse(result.unwrap());
  }

  @Get(':projectId/work-items/:workItemId/history')
  @ApiOperation({ summary: 'Read Work Item status history' })
  public async history(
    @GetUser('id') ownerId: string,
    @Param('projectId', new ParseUUIDPipe()) projectId: string,
    @Param('workItemId', new ParseUUIDPipe()) workItemId: string,
    @Query() query: GetProjectWorkItemHistoryQueryDto,
  ) {
    const result = await this.queryBus.execute(
      new GetProjectWorkItemHistoryQuery(
        projectId,
        ownerId,
        workItemId,
        query.page,
        query.limit,
      ),
    );
    return ProjectWorkItemPresenter.toHistoryResponse(result.unwrap());
  }
}
