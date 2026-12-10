import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { Permission } from '@searchnest/authorization';
import {
  ConfirmFieldsRequest,
  CreateIndexRequest,
  type IndexListResponse,
  type IndexResponse,
  ListRecordsRequest,
  type RecordListResponse,
  UpdateIndexRequest,
} from '@searchnest/contracts';
import type { AuthenticatedMember, WorkspaceContext } from '@/platform/http/auth/auth-request.js';
import { CurrentMember } from '@/platform/http/auth/current-member.decorator.js';
import { CurrentWorkspace } from '@/platform/http/auth/current-workspace.decorator.js';
import { RequirePermission } from '@/platform/http/auth/require-permission.decorator.js';
import { ZodValidationPipe } from '@/platform/http/validation/zod-validation.pipe.js';
import { ConfirmFieldsCommand } from '@/modules/indexes/application/command/confirm-fields/confirm-fields.command.js';
import { CreateIndexCommand } from '@/modules/indexes/application/command/create-index/create-index.command.js';
import { RenameIndexCommand } from '@/modules/indexes/application/command/rename-index/rename-index.command.js';
import { GetIndexQuery } from '@/modules/indexes/application/query/get-index/get-index.query.js';
import { ListRecordsQuery } from '@/modules/indexes/application/query/list-records/list-records.query.js';
import { ListIndexesQuery } from '@/modules/indexes/application/query/list-indexes/list-indexes.query.js';
import { IndexNotFoundError } from '@/modules/indexes/domain/error/indexes.errors.js';
import { IndexIdPipe } from '@/modules/indexes/api/http/pipe/index-id.pipe.js';
import { IndexResponseMapper } from '@/modules/indexes/api/http/response/index.response.js';

@Controller('workspaces/:workspaceId/indexes')
export class IndexesController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @RequirePermission(Permission.IndexesManage)
  async create(
    @CurrentWorkspace() workspace: WorkspaceContext,
    @CurrentMember() member: AuthenticatedMember,
    @Body(new ZodValidationPipe(CreateIndexRequest)) body: CreateIndexRequest,
  ): Promise<IndexResponse> {
    const { id } = await this.commandBus.execute(
      new CreateIndexCommand(workspace.workspaceId, member.memberId, body.name),
    );
    const index = await this.queryBus.execute(new GetIndexQuery(workspace.workspaceId, id));
    if (!index) throw new IndexNotFoundError();
    return IndexResponseMapper.toResponse(index);
  }

  @Get()
  @RequirePermission(Permission.IndexesRead)
  async list(@CurrentWorkspace() workspace: WorkspaceContext): Promise<IndexListResponse> {
    const indexes = await this.queryBus.execute(new ListIndexesQuery(workspace.workspaceId));
    return IndexResponseMapper.toListResponse(indexes);
  }

  @Get(':indexId')
  @RequirePermission(Permission.IndexesRead)
  async get(
    @CurrentWorkspace() workspace: WorkspaceContext,
    @Param('indexId', IndexIdPipe) indexId: string,
  ): Promise<IndexResponse> {
    const index = await this.queryBus.execute(new GetIndexQuery(workspace.workspaceId, indexId));
    if (!index) throw new IndexNotFoundError();
    return IndexResponseMapper.toResponse(index);
  }

  @Get(':indexId/records')
  @RequirePermission(Permission.IndexesRead)
  async records(
    @CurrentWorkspace() workspace: WorkspaceContext,
    @Param('indexId', IndexIdPipe) indexId: string,
    @Query(new ZodValidationPipe(ListRecordsRequest)) query: ListRecordsRequest,
  ): Promise<RecordListResponse> {
    const page = await this.queryBus.execute(
      new ListRecordsQuery(workspace.workspaceId, indexId, query.q, query.after),
    );
    if (!page) throw new IndexNotFoundError();
    return page;
  }

  @Patch(':indexId')
  @RequirePermission(Permission.IndexesManage)
  @HttpCode(HttpStatus.NO_CONTENT)
  async update(
    @CurrentWorkspace() workspace: WorkspaceContext,
    @Param('indexId', IndexIdPipe) indexId: string,
    @Body(new ZodValidationPipe(UpdateIndexRequest)) body: UpdateIndexRequest,
  ): Promise<void> {
    await this.commandBus.execute(
      new RenameIndexCommand(workspace.workspaceId, indexId, body.name),
    );
  }

  @Put(':indexId/fields')
  @RequirePermission(Permission.IndexesManage)
  async confirmFields(
    @CurrentWorkspace() workspace: WorkspaceContext,
    @Param('indexId', IndexIdPipe) indexId: string,
    @Body(new ZodValidationPipe(ConfirmFieldsRequest)) body: ConfirmFieldsRequest,
  ): Promise<IndexResponse> {
    await this.commandBus.execute(
      new ConfirmFieldsCommand(workspace.workspaceId, indexId, body.fields),
    );
    const index = await this.queryBus.execute(new GetIndexQuery(workspace.workspaceId, indexId));
    if (!index) throw new IndexNotFoundError();
    return IndexResponseMapper.toResponse(index);
  }
}
