import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { logAuthFailure } from "./diagnostics";

describe("auth failure diagnostics", () => {
  afterEach(() => vi.restoreAllMocks());

  it("logs a correlatable id and redacts email, credentials, and tokens", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const diagnostic = logAuthFailure("seller.setup.insert_profile", {
      code: "42501",
      message:
        "failure for owner@example.com password=hidden, token=private, api_key=secret, Bearer abc",
    });

    expect(diagnostic.errorId).toMatch(/^[a-f\d]{8}$/);
    expect(log).toHaveBeenCalledWith("Auth operation failed", {
      errorId: diagnostic.errorId,
      step: "seller.setup.insert_profile",
      errorCode: "42501",
      errorMessage:
        "failure for [redacted-email] password=[redacted], token=[redacted], api_key=[redacted], Bearer [redacted]",
    });
  });
});
