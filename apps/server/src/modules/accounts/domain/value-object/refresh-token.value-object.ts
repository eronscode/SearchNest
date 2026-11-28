const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export class RefreshToken {
  private constructor(
    readonly sessionId: string,
    readonly secret: string,
  ) {}

  static of(sessionId: string, secret: string): RefreshToken {
    return new RefreshToken(sessionId, secret);
  }

  static parse(value: string | undefined): RefreshToken | undefined {
    const [sessionId, secret, ...rest] = (value ?? '').split('.');
    if (!sessionId || !secret || rest.length > 0 || !UUID.test(sessionId)) return undefined;
    return new RefreshToken(sessionId, secret);
  }

  toString(): string {
    return `${this.sessionId}.${this.secret}`;
  }
}
