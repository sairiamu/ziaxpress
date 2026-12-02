/**
 * Typed DomainError for business rule and validation failures.
 */
export class DomainError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    cause?: unknown
  ) {
    super(message, { cause });
    this.name = "DomainError";
  }
}
