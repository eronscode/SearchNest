import { Injectable } from '@nestjs/common';
import { IdParamPipe } from '@/platform/http/validation/id-param.pipe.js';
import { ImportNotFoundError } from '@/modules/imports/domain/error/imports.errors.js';

@Injectable()
export class ImportIdPipe extends IdParamPipe {
  protected notFound(): ImportNotFoundError {
    return new ImportNotFoundError();
  }
}
