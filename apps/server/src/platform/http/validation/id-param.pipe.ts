import type { PipeTransform } from '@nestjs/common';
import type { AppError } from '@/shared/errors/app-error.js';
import { isId } from '@/shared/ids.js';

export abstract class IdParamPipe implements PipeTransform<string, string> {
  protected abstract notFound(): AppError;

  transform(value: string): string {
    if (!isId(value)) throw this.notFound();
    return value;
  }
}
