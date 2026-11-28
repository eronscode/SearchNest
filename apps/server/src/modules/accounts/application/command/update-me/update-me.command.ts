import { Command } from '@nestjs/cqrs';

export class UpdateMeCommand extends Command<void> {
  constructor(
    readonly memberId: string,
    readonly firstName: string,
    readonly lastName: string,
  ) {
    super();
  }
}
