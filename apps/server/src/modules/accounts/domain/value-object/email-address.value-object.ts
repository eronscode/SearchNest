export class EmailAddress {
  private constructor(readonly value: string) {}

  static from(raw: string): EmailAddress {
    return new EmailAddress(raw.trim().toLowerCase());
  }
}
