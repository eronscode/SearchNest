import { Command } from '@nestjs/cqrs';

export class SendVerificationEmailCommand extends Command<void> {
  constructor(readonly email: string) {
    super();
  }
}
