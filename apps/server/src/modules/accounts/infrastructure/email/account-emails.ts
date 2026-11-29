import { createElement } from 'react';
import { Inject, Injectable } from '@nestjs/common';
import type { Config } from '@/platform/config/config.js';
import { CONFIG } from '@/platform/config/config.module.js';
import { EmailQueue } from '@/platform/email/email-queue.js';
import { renderEmail } from '@/platform/email/render-email.js';
import { AccountExists } from './template/account-exists.js';
import { PasswordChanged } from './template/password-changed.js';
import { ResetPassword } from './template/reset-password.js';
import { VerifyEmail } from './template/verify-email.js';

@Injectable()
export class AccountEmails {
  constructor(
    private readonly emailQueue: EmailQueue,
    @Inject(CONFIG) private readonly config: Config,
  ) {}

  async sendVerification(to: string, token: string): Promise<void> {
    const link = `${this.config.dashboardUrl}/verify-email?token=${encodeURIComponent(token)}`;
    const content = await renderEmail(createElement(VerifyEmail, { link }));
    await this.emailQueue.enqueue({ to, subject: 'Verify your email', ...content });
  }

  async sendAccountExists(to: string): Promise<void> {
    const link = `${this.config.dashboardUrl}/log-in`;
    const content = await renderEmail(createElement(AccountExists, { link }));
    await this.emailQueue.enqueue({ to, subject: 'You already have an account', ...content });
  }

  async sendPasswordReset(to: string, token: string): Promise<void> {
    const link = `${this.config.dashboardUrl}/reset-password?token=${encodeURIComponent(token)}`;
    const content = await renderEmail(createElement(ResetPassword, { link }));
    await this.emailQueue.enqueue({ to, subject: 'Reset your password', ...content });
  }

  async sendPasswordChanged(to: string): Promise<void> {
    const link = `${this.config.dashboardUrl}/log-in`;
    const content = await renderEmail(createElement(PasswordChanged, { link }));
    await this.emailQueue.enqueue({ to, subject: 'Your password was changed', ...content });
  }
}
