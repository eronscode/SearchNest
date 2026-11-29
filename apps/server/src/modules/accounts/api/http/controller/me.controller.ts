import { Body, Controller, Get, HttpCode, HttpStatus, Patch } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { type MeResponse, UpdateMeRequest } from '@searchnest/contracts';
import type { AuthenticatedMember } from '@/platform/http/auth/auth-request.js';
import { CurrentMember } from '@/platform/http/auth/current-member.decorator.js';
import { ZodValidationPipe } from '@/platform/http/validation/zod-validation.pipe.js';
import { UpdateMeCommand } from '@/modules/accounts/application/command/update-me/update-me.command.js';
import { GetMeQuery } from '@/modules/accounts/application/query/get-me/get-me.query.js';

@Controller('me')
export class MeController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  get(@CurrentMember() member: AuthenticatedMember): Promise<MeResponse> {
    return this.queryBus.execute(new GetMeQuery(member.memberId));
  }

  @Patch()
  @HttpCode(HttpStatus.NO_CONTENT)
  async update(
    @CurrentMember() member: AuthenticatedMember,
    @Body(new ZodValidationPipe(UpdateMeRequest)) body: UpdateMeRequest,
  ): Promise<void> {
    await this.commandBus.execute(
      new UpdateMeCommand(member.memberId, body.firstName, body.lastName),
    );
  }
}
