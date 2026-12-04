import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  cookieStore: {
    get: vi.fn(),
    set: vi.fn(),
  },
}));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => mocks.cookieStore }));
vi.mock("@/lib/env/server", () => ({ getSupabaseServiceRoleKey: () => "test-service-role-key" }));

import {
  clearRecoverySession,
  grantRecoverySession,
  isValidRecoveryCookie,
} from "./recovery-session";

describe("recovery session cookie", () => {
  beforeEach(() => vi.clearAllMocks());

  it("signs a short-lived cookie for one user and rejects tampering or expiry", async () => {
    await grantRecoverySession("user-1", "sw");
    const value = mocks.cookieStore.set.mock.calls[0]?.[1] as string;
    const [, expiration] = value.split(".");
    const expirationSeconds = Number(expiration);

    expect(isValidRecoveryCookie(value, "user-1", expirationSeconds - 1)).toBe(true);
    expect(isValidRecoveryCookie(value, "user-2", expirationSeconds - 1)).toBe(false);
    expect(isValidRecoveryCookie(value, "user-1", expirationSeconds)).toBe(false);
    expect(isValidRecoveryCookie(`${value.slice(0, -1)}0`, "user-1", expirationSeconds - 1)).toBe(
      false
    );
    expect(mocks.cookieStore.set.mock.calls[0]?.[2]).toMatchObject({
      httpOnly: true,
      sameSite: "lax",
      path: "/sw/reset-password",
      maxAge: 1800,
    });
  });

  it("clears recovery cookies for both supported locale routes", async () => {
    await clearRecoverySession();

    expect(mocks.cookieStore.set).toHaveBeenCalledTimes(2);
    expect(mocks.cookieStore.set.mock.calls.map((call) => call[2]?.path)).toEqual([
      "/sw/reset-password",
      "/en/reset-password",
    ]);
  });
});
