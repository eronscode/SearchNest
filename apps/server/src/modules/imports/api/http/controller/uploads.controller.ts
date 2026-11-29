import { Body, Controller, Param, Post } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { Permission } from '@searchnest/authorization';
import { CreateUploadRequest, type UploadResponse } from '@searchnest/contracts';
import type { AuthenticatedMember, WorkspaceContext } from '@/platform/http/auth/auth-request.js';
import { CurrentMember } from '@/platform/http/auth/current-member.decorator.js';
import { CurrentWorkspace } from '@/platform/http/auth/current-workspace.decorator.js';
import { RequirePermission } from '@/platform/http/auth/require-permission.decorator.js';
import { ZodValidationPipe } from '@/platform/http/validation/zod-validation.pipe.js';
import { CreateUploadCommand } from '@/modules/imports/application/command/create-upload/create-upload.command.js';
import { IndexIdPipe } from '@/modules/imports/api/http/pipe/index-id.pipe.js';
import { UploadResponseMapper } from '@/modules/imports/api/http/response/upload.response.js';

@Controller('workspaces/:workspaceId/indexes/:indexId/uploads')
export class UploadsController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post()
  @RequirePermission(Permission.ImportsCreate)
  async create(
    @CurrentWorkspace() workspace: WorkspaceContext,
    @CurrentMember() member: AuthenticatedMember,
    @Param('indexId', IndexIdPipe) indexId: string,
    @Body(new ZodValidationPipe(CreateUploadRequest)) body: CreateUploadRequest,
  ): Promise<UploadResponse> {
    const upload = await this.commandBus.execute(
      new CreateUploadCommand(
        workspace.workspaceId,
        indexId,
        member.memberId,
        body.fileName,
        body.sizeBytes,
      ),
    );
    return UploadResponseMapper.toResponse(upload);
  }
}
