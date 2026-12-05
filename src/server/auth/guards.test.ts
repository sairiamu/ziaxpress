import { beforeEach, describe, expect, it, vi } from "vitest";
import type { User } from "@supabase/supabase-js";

const mocks = vi.hoisted(() => ({
  getClaims: vi.fn(),
  getUser: vi.fn(),
  maybeSingle: vi.fn(),
  from: vi.fn(),
  adminFrom: vi.fn(),
  eq: vi.fn(),
  redirect: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: vi.fn(async () => ({
    auth: { getClaims: mocks.getClaims, getUser: mocks.getUser },
    from: mocks.from,
  })),
}));
vi.mock("@/lib/supabase/admin", () => ({
  createSupabaseAdminClient: vi.fn(() => ({ from: mocks.adminFrom })),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/i18n/navigation", () => ({ redirect: mocks.redirect }));

import { requireAdmin, requireSeller, requireUser, requireVerifiedEmail } from "./guards";

const confirmedUser = {
  id: "user-1",
  email: "person@example.com",
  email_confirmed_at: "2026-01-01T00:00:00.000Z",
} as User;

function setAuthenticatedUser(user: User | null) {
  mocks.getClaims.mockResolvedValue({
    data: { claims: user ? { sub: user.id } : null },
    error: null,
  });
  mocks.getUser.mockResolvedValue({ data: { user }, error: null });
}

describe("server auth guards", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.redirect.mockImplementation((destination: { href: string; locale: string }) => {
      throw new Error(`REDIRECT:/${destination.locale}${destination.href}`);
    });
    mocks.eq.mockReturnThis();
    mocks.from.mockReturnValue({ select: vi.fn(() => ({ eq: mocks.eq })) });
    mocks.adminFrom.mockReturnValue({
      select: vi.fn(() => ({ eq: vi.fn(() => ({ maybeSingle: mocks.maybeSingle })) })),
    });
  });

  it("gets the user only after validating claims", async () => {
    setAuthenticatedUser(confirmedUser);
    await expect(requireUser("sw")).resolves.toMatchObject({ id: confirmedUser.id });
    expect(mocks.getClaims).toHaveBeenCalledOnce();
    expect(mocks.getUser).toHaveBeenCalledOnce();
  });

  it("redirects anonymous users to login and unverified users to verification", async () => {
    setAuthenticatedUser(null);
    await expect(requireUser("en", "/account/orders")).rejects.toThrow(
      "REDIRECT:/en/login?next=%2Faccount%2Forders"
    );

    setAuthenticatedUser({ ...confirmedUser, email_confirmed_at: undefined });
    await expect(requireVerifiedEmail("sw")).rejects.toThrow(
      "REDIRECT:/sw/verify-email?next=%2Faccount&email=person%40example.com"
    );
  });

  it("requires a non-none seller profile and an admin table row", async () => {
    setAuthenticatedUser(confirmedUser);
    mocks.maybeSingle.mockResolvedValue({ data: { status: "pending" }, error: null });
    mocks.from.mockReturnValue({
      select: vi.fn(() => ({ eq: vi.fn(() => ({ maybeSingle: mocks.maybeSingle })) })),
    });
    await expect(requireSeller("sw")).resolves.toMatchObject({
      kind: "allowed",
      user: { id: confirmedUser.id },
    });

    mocks.maybeSingle.mockResolvedValue({ data: { status: "approved" }, error: null });
    await expect(requireSeller("sw")).resolves.toMatchObject({ kind: "allowed" });

    mocks.maybeSingle.mockResolvedValue({ data: { status: "none" }, error: null });
    await expect(requireSeller("en")).rejects.toThrow("REDIRECT:/en/account");

    mocks.maybeSingle.mockResolvedValue({ data: null, error: null });
    await expect(requireAdmin("en")).rejects.toThrow("REDIRECT:/en/login?next=%2Faccount");

    mocks.maybeSingle.mockResolvedValue({ data: { user_id: confirmedUser.id }, error: null });
    await expect(requireAdmin("en")).resolves.toMatchObject({ id: confirmedUser.id });
  });

  it("redirects a missing seller profile to the customer account", async () => {
    setAuthenticatedUser(confirmedUser);
    mocks.maybeSingle.mockResolvedValue({ data: null, error: null });
    mocks.from.mockReturnValue({
      select: vi.fn(() => ({ eq: vi.fn(() => ({ maybeSingle: mocks.maybeSingle })) })),
    });
    await expect(requireSeller()).rejects.toThrow("REDIRECT:/sw/account");
  });

  it("returns localized-screen outcomes for rejected and suspended sellers", async () => {
    setAuthenticatedUser(confirmedUser);
    mocks.from.mockReturnValue({
      select: vi.fn(() => ({ eq: vi.fn(() => ({ maybeSingle: mocks.maybeSingle })) })),
    });
    mocks.maybeSingle.mockResolvedValue({ data: { status: "rejected" }, error: null });
    await expect(requireSeller("sw")).resolves.toEqual({ kind: "rejected" });

    mocks.maybeSingle.mockResolvedValue({ data: { status: "suspended" }, error: null });
    await expect(requireSeller("sw")).resolves.toEqual({ kind: "suspended" });
  });

  it("returns an error-screen outcome and logs the read failure instead of redirecting", async () => {
    setAuthenticatedUser(confirmedUser);
    const log = vi.spyOn(console, "warn").mockImplementation(() => {});
    mocks.maybeSingle.mockResolvedValue({
      data: null,
      error: { code: "42501", message: "permission denied for table seller_profiles" },
    });
    mocks.from.mockReturnValue({
      select: vi.fn(() => ({ eq: vi.fn(() => ({ maybeSingle: mocks.maybeSingle })) })),
    });

    await expect(requireSeller("sw")).resolves.toEqual({ kind: "error" });
    expect(log).toHaveBeenCalledWith("Seller guard decision", {
      step: "seller.guard.require_seller",
      userId: confirmedUser.id,
      rowFound: null,
      status: null,
      decision: "error",
      reason: "profile_read_error",
      errorCode: "42501",
      errorMessage: "permission denied for table seller_profiles",
    });
    log.mockRestore();
  });

  it("logs the allow decision for a pending seller without including the email", async () => {
    setAuthenticatedUser(confirmedUser);
    mocks.maybeSingle.mockResolvedValue({ data: { status: "pending" }, error: null });
    mocks.from.mockReturnValue({
      select: vi.fn(() => ({ eq: vi.fn(() => ({ maybeSingle: mocks.maybeSingle })) })),
    });
    const log = vi.spyOn(console, "warn").mockImplementation(() => {});

    await expect(requireSeller("sw")).resolves.toMatchObject({ kind: "allowed" });
    expect(log).toHaveBeenCalledWith("Seller guard decision", {
      step: "seller.guard.require_seller",
      userId: confirmedUser.id,
      rowFound: true,
      status: "pending",
      decision: "allow",
      reason: "seller_status_allowed",
      errorCode: null,
      errorMessage: null,
    });
    expect(JSON.stringify(log.mock.calls)).not.toContain(confirmedUser.email);
    log.mockRestore();
  });
});
