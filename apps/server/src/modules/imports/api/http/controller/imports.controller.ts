import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  Res,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { Permission } from '@searchnest/authorization';
import type { Response } from 'express';
import {
  ChangeFieldsRequest,
  type ChangeFieldsResponse,
  type ImportListResponse,
  type ImportResponse,
  type RejectedFileResponse,
  type RejectedRecordListResponse,
  RejectedRecordsRequest,
  StartImportRequest,
} from '@searchnest/contracts';
import type { AuthenticatedMember, WorkspaceContext } from '@/platform/http/auth/auth-request.js';
import { CurrentMember } from '@/platform/http/auth/current-member.decorator.js';
import { CurrentWorkspace } from '@/platform/http/auth/current-workspace.decorator.js';
import { RequirePermission } from '@/platform/http/auth/require-permission.decorator.js';
import { ZodValidationPipe } from '@/platform/http/validation/zod-validation.pipe.js';
import { ChangeFieldsCommand } from '@/modules/imports/application/command/change-fields/change-fields.command.js';
import { DeleteIndexCommand } from '@/modules/imports/application/command/delete-index/delete-index.command.js';
import { QueueIndexJobCommand } from '@/modules/imports/application/command/queue-index-job/queue-index-job.command.js';
import { StartImportCommand } from '@/modules/imports/application/command/start-import/start-import.command.js';
import { GetImportQuery } from '@/modules/imports/application/query/get-import/get-import.query.js';
import { GetRejectedFileQuery } from '@/modules/imports/application/query/get-rejected-file/get-rejected-file.query.js';
import { ListImportsQuery } from '@/modules/imports/application/query/list-imports/list-imports.query.js';
import { ListLatestImportsQuery } from '@/modules/imports/application/query/list-latest-imports/list-latest-imports.query.js';
import { ListRejectedRecordsQuery } from '@/modules/imports/application/query/list-rejected-records/list-rejected-records.query.js';
import { ImportNotFoundError } from '@/modules/imports/domain/error/imports.errors.js';
import { ImportIdPipe } from '@/modules/imports/api/http/pipe/import-id.pipe.js';
import { IndexIdPipe } from '@/modules/imports/api/http/pipe/index-id.pipe.js';
import { ImportResponseMapper } from '@/modules/imports/api/http/response/import.response.js';
import { RejectedRecordResponseMapper } from '@/modules/imports/api/http/response/rejected-record.response.js';

@Controller('workspaces/:workspaceId')
export class ImportsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post('indexes/:indexId/imports')
  @RequirePermission(Permission.ImportsCreate)
  @HttpCode(HttpStatus.ACCEPTED)
  async start(
    @CurrentWorkspace() workspace: WorkspaceContext,
    @CurrentMember() member: AuthenticatedMember,
    @Param('indexId', IndexIdPipe) indexId: string,
    @Body(new ZodValidationPipe(StartImportRequest)) body: StartImportRequest,
  ): Promise<ImportResponse> {
    const { id } = await this.commandBus.execute(
      new StartImportCommand(
        workspace.workspaceId,
        indexId,
        member.memberId,
        body.uploadId,
        body.replace,
        body.fields,
      ),
    );
    return this.importResponse(workspace.workspaceId, indexId, id);
  }

  @Delete('indexes/:indexId/records')
  @RequirePermission(Permission.IndexesManage)
  @HttpCode(HttpStatus.ACCEPTED)
  async deleteRecords(
    @CurrentWorkspace() workspace: WorkspaceContext,
    @CurrentMember() member: AuthenticatedMember,
    @Param('indexId', IndexIdPipe) indexId: string,
  ): Promise<ImportResponse> {
    const { id } = await this.commandBus.execute(
      new QueueIndexJobCommand(workspace.workspaceId, indexId, member.memberId, 'delete_records'),
    );
    return this.importResponse(workspace.workspaceId, indexId, id);
  }

  @Put('indexes/:indexId/fields')
  @RequirePermission(Permission.IndexesManage)
  @HttpCode(HttpStatus.ACCEPTED)
  async changeFields(
    @CurrentWorkspace() workspace: WorkspaceContext,
    @CurrentMember() member: AuthenticatedMember,
    @Param('indexId', IndexIdPipe) indexId: string,
    @Body(new ZodValidationPipe(ChangeFieldsRequest)) body: ChangeFieldsRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<ChangeFieldsResponse> {
    const job = await this.commandBus.execute(
      new ChangeFieldsCommand(
        workspace.workspaceId,
        indexId,
        member.memberId,
        body.fieldsVersion,
        body.fields,
      ),
    );
    if (!job) {
      response.status(HttpStatus.OK);
      return { changed: false };
    }
    return this.importResponse(workspace.workspaceId, indexId, job.id);
  }

  @Delete('indexes/:indexId/fields')
  @RequirePermission(Permission.IndexesManage)
  @HttpCode(HttpStatus.ACCEPTED)
  async startOver(
    @CurrentWorkspace() workspace: WorkspaceContext,
    @CurrentMember() member: AuthenticatedMember,
    @Param('indexId', IndexIdPipe) indexId: string,
  ): Promise<ImportResponse> {
    const { id } = await this.commandBus.execute(
      new QueueIndexJobCommand(workspace.workspaceId, indexId, member.memberId, 'start_over'),
    );
    return this.importResponse(workspace.workspaceId, indexId, id);
  }

  @Delete('indexes/:indexId')
  @RequirePermission(Permission.IndexesManage)
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteIndex(
    @CurrentWorkspace() workspace: WorkspaceContext,
    @CurrentMember() member: AuthenticatedMember,
    @Param('indexId', IndexIdPipe) indexId: string,
  ): Promise<void> {
    await this.commandBus.execute(
      new DeleteIndexCommand(workspace.workspaceId, indexId, member.memberId),
    );
  }

  @Get('indexes/:indexId/imports')
  @RequirePermission(Permission.ImportsRead)
  async list(
    @CurrentWorkspace() workspace: WorkspaceContext,
    @Param('indexId', IndexIdPipe) indexId: string,
  ): Promise<ImportListResponse> {
    const items = await this.queryBus.execute(new ListImportsQuery(workspace.workspaceId, indexId));
    return ImportResponseMapper.toListResponse(items);
  }

  @Get('indexes/:indexId/imports/:importId')
  @RequirePermission(Permission.ImportsRead)
  async get(
    @CurrentWorkspace() workspace: WorkspaceContext,
    @Param('indexId', IndexIdPipe) indexId: string,
    @Param('importId', ImportIdPipe) importId: string,
  ): Promise<ImportResponse> {
    const item = await this.queryBus.execute(
      new GetImportQuery(workspace.workspaceId, indexId, importId),
    );
    if (!item) throw new ImportNotFoundError();
    return ImportResponseMapper.toResponse(item);
  }

  @Get('indexes/:indexId/imports/:importId/rejected-records')
  @RequirePermission(Permission.ImportsRead)
  async rejectedRecords(
    @CurrentWorkspace() workspace: WorkspaceContext,
    @Param('indexId', IndexIdPipe) indexId: string,
    @Param('importId', ImportIdPipe) importId: string,
    @Query(new ZodValidationPipe(RejectedRecordsRequest)) query: RejectedRecordsRequest,
  ): Promise<RejectedRecordListResponse> {
    const page = await this.queryBus.execute(
      new ListRejectedRecordsQuery(workspace.workspaceId, indexId, importId, query.page),
    );
    if (!page) throw new ImportNotFoundError();
    return RejectedRecordResponseMapper.toPageResponse(page);
  }

  @Get('indexes/:indexId/imports/:importId/rejected-file')
  @RequirePermission(Permission.ImportsRead)
  async rejectedFile(
    @CurrentWorkspace() workspace: WorkspaceContext,
    @Param('indexId', IndexIdPipe) indexId: string,
    @Param('importId', ImportIdPipe) importId: string,
  ): Promise<RejectedFileResponse> {
    const file = await this.queryBus.execute(
      new GetRejectedFileQuery(workspace.workspaceId, indexId, importId),
    );
    return RejectedRecordResponseMapper.toFileResponse(file);
  }

  @Get('imports/latest')
  @RequirePermission(Permission.ImportsRead)
  async latest(@CurrentWorkspace() workspace: WorkspaceContext): Promise<ImportListResponse> {
    const items = await this.queryBus.execute(new ListLatestImportsQuery(workspace.workspaceId));
    return ImportResponseMapper.toListResponse(items);
  }

  private async importResponse(
    workspaceId: string,
    indexId: string,
    importId: string,
  ): Promise<ImportResponse> {
    const item = await this.queryBus.execute(new GetImportQuery(workspaceId, indexId, importId));
    if (!item) throw new ImportNotFoundError();
    return ImportResponseMapper.toResponse(item);
  }
}
