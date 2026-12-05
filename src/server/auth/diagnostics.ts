import "server-only";
import { randomUUID } from "node:crypto";

export class AuthDiagnosticError extends Error {
  constructor(
    message: string,
    readonly errorId: string
  ) {
    super(message);
    this.name = "AuthDiagnosticError";
  }
}

export function getSafeAuthErrorDetails(error: unknown): { code: string; message: string } {
  const value =
    typeof error === "object" && error !== null
      ? (error as { code?: unknown; message?: unknown })
      : undefined;
  const rawMessage = typeof value?.message === "string" ? value.message : "Unknown server error";
  const message = rawMessage
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[redacted-email]")
    .replace(/\bBearer\s+\S+/gi, "Bearer [redacted]")
    .replace(/\b(?:sb_secret_|sb_publishable_)[A-Za-z0-9_-]+/g, "[redacted-key]")
    .replace(/\beyJ[A-Za-z0-9_-]*\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g, "[redacted-token]")
    .replace(
      /\b(password|token(?:_hash)?|secret|authorization|service[_ -]?role[_ -]?key|api[_ -]?key)\s*[:=]\s*[^,;]*/gi,
      "$1=[redacted]"
    );

  return {
    code: typeof value?.code === "string" ? value.code : "UNKNOWN",
    message,
  };
}

export function logAuthFailure(
  step: string,
  error: unknown,
  metadata: { serviceRoleKeyConfigured?: boolean } = {}
): AuthDiagnosticError {
  const errorId = randomUUID().replaceAll("-", "").slice(0, 8);
  const details = getSafeAuthErrorDetails(error);
  console.error("Auth operation failed", {
    errorId,
    step,
    errorCode: details.code,
    errorMessage: details.message,
    ...metadata,
  });
  return new AuthDiagnosticError("The authentication operation failed.", errorId);
}

export function getAuthErrorId(error: unknown): string | undefined {
  return error instanceof AuthDiagnosticError ? error.errorId : undefined;
}
