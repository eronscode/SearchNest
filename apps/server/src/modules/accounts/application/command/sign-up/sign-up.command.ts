import { Command } from '@nestjs/cqrs';

export class SignUpCommand extends Command<void> {
  constructor(
    readonly email: string,
    readonly password: string,
  ) {
    super();
  }
}
