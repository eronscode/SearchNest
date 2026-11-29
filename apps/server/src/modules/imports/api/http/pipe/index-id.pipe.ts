import { Injectable } from '@nestjs/common';
import { IdParamPipe } from '@/platform/http/validation/id-param.pipe.js';
import { IndexNotFoundError } from '@/modules/imports/domain/error/imports.errors.js';

@Injectable()
export class IndexIdPipe extends IdParamPipe {
  protected notFound(): IndexNotFoundError {
    return new IndexNotFoundError();
  }
}
