export class ImportFailedError extends Error {
  static unexpected(): ImportFailedError {
    return new ImportFailedError('Something went wrong while importing. Try the import again');
  }
}
